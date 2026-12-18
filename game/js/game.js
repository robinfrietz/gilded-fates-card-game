// Gilded Fates — a dueling card game at the Gilded Table.
// Climb five duelists, draft a card after every win, and beat THE HOUSE.
// Play two cards of one house in a turn to trigger that house's Fate.
import { HOUSES, CARDS, byId, STARTER_DECK, FOES } from './cards.js';
import { makeRng, shuffle, pick } from './rng.js';
import { sfx } from './audio.js';

const felt = document.getElementById('felt');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || (Date.now() % 100000));
let rng = makeRng(seed);

const S = {
  screen: 'title', foeIdx: 0, deck: [], draw: [], hand: [], discard: [],
  hp: 40, maxHp: 40, guard: 0, energy: 3, maxEnergy: 3, turn: 1,
  foeHp: 0, foeMaxHp: 0, foeGuard: 0, foeBurn: 0, foeWeak: 0, intentI: 0,
  playedHouses: {}, fateDone: {}, score: 0, busy: false, log: '', draft: [],
  best: Number(localStorage.getItem('gilded-fates-best') || 0),
};
const foe = () => FOES[S.foeIdx];
const intent = () => foe().cycle[S.intentI % foe().cycle.length];
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function say(t) { status.textContent = t; }
function log(t) { S.log = t; }

function cardHTML(id, opts = {}) {
  const c = byId[id], h = HOUSES[c.house];
  const afford = opts.affordable !== false;
  const rot = opts.rot || 0, lift = opts.lift || 0;
  return `<div class="card ${afford ? '' : 'unaffordable'}" role="button" tabindex="0"
    data-id="${id}" data-idx="${opts.idx ?? ''}" aria-label="${esc(c.name)}, cost ${c.cost}, ${esc(c.text)}"
    style="--c:${h.color};--deep:${h.deep};transform:rotate(${rot}deg) translateY(${lift}px)">
    <div class="cost">${c.cost}</div>
    <div class="house-tag">${h.glyph} ${h.name}</div>
    <div class="art">${c.art}</div>
    <div class="name">${esc(c.name)}</div>
    <div class="text">${esc(c.text)}</div>
    ${opts.key ? `<div class="key">key ${opts.key}</div>` : ''}
  </div>`;
}
function ladderHTML() {
  return `<div class="ladder">${FOES.map((f, i) =>
    `<div class="rung ${i < S.foeIdx ? 'done' : i === S.foeIdx ? 'now' : ''}" title="${esc(f.name)}">${i < S.foeIdx ? '✓' : f.art}</div>`
  ).join('<span>›</span>')}</div>`;
}
function intentText() {
  const [kind, n] = intent();
  const weak = S.foeWeak ? ` (−${S.foeWeak} Weak)` : '';
  if (kind === 'strike') return `<b>${esc(foe().name)}</b> intends to strike for <b>${Math.max(0, n - S.foeWeak)}</b>${weak}`;
  if (kind === 'guard') return `<b>${esc(foe().name)}</b> intends to gain <b>${n} Guard</b>`;
  if (kind === 'mend') return `<b>${esc(foe().name)}</b> intends to mend <b>${n} HP</b>`;
  return `<b>${esc(foe().name)}</b> is <b>charging</b> a heavy blow…`;
}
function badges(guard, burn, weak) {
  let out = '';
  if (guard > 0) out += `<span class="badge guard">⛨ Guard ${guard}</span>`;
  if (burn > 0) out += `<span class="badge burn">♨ Burn ${burn}/turn</span>`;
  if (weak > 0) out += `<span class="badge weak">∿ Weak −${weak}</span>`;
  return `<div class="badges">${out}</div>`;
}

/* ---------------- screens ---------------- */
function render() {
  if (S.screen === 'title') return renderTitle();
  if (S.screen === 'battle') return renderBattle();
  if (S.screen === 'draft') return renderDraft();
  if (S.screen === 'victory') return renderEnd(true);
  if (S.screen === 'defeat') return renderEnd(false);
}
function renderTitle() {
  felt.innerHTML = `<div class="screen title-wrap">
    <div class="crest">♚</div>
    <h1 class="game-title">Gilded Fates</h1>
    <div class="tagline">Five duelists. One table. The House always wins — almost.</div>
    <div class="house-row">${Object.values(HOUSES).map(h =>
      `<div class="house-chip" style="--c:${h.color}"><b>${h.glyph}</b> ${h.name} · Fate: ${h.fate}</div>`).join('')}</div>
    <button class="btn" id="start">Take your seat</button>
    <div class="howto">Play cards with <b>mouse</b> or keys <b>1–7</b>, end your turn with <b>Space</b>.
      Energy refills each turn; Guard soaks the foe's telegraphed strike.
      Play <b>two cards of one house</b> in a turn to trigger its <b>Fate</b>.
      Win a duel to <b>draft</b> a new card into your deck — then climb to <b>THE HOUSE</b>.</div>
    ${S.best ? `<div class="best-line">Best score at this table: ${S.best}</div>` : ''}
  </div>`;
  document.getElementById('start').onclick = () => { sfx.click(); newRun(); };
  say('Gilded Fates title screen. Press Take your seat to begin.');
}
function renderBattle() {
  const f = foe();
  const n = S.hand.length;
  const hand = S.hand.map((id, i) => {
    const c = byId[id];
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHTML(id, { idx: i, key: i + 1, rot, lift, affordable: c.cost <= S.energy && !S.busy });
  }).join('');
  felt.innerHTML = `<div class="screen battle">
    <div class="foe-zone">
      <div class="foe-card" style="--hue:${f.hue}">
        <div class="foe-art">${f.art}</div>
        <div>
          <div class="foe-name">${esc(f.name)}</div>
          <div class="foe-title">${esc(f.title)} · Duel ${S.foeIdx + 1} of ${FOES.length}</div>
          <div class="hpbar"><i style="width:${Math.max(0, S.foeHp / S.foeMaxHp * 100)}%"></i>
            <span>♥ ${Math.max(0, S.foeHp)} / ${S.foeMaxHp}</span></div>
          ${badges(S.foeGuard, S.foeBurn, S.foeWeak)}
        </div>
      </div>
      <div class="intent">${intentText()}</div>
    </div>
    <div class="mid-row">
      <div class="pile"><div class="stack">★</div>Deck<br><b>${S.draw.length}</b></div>
      <div>
        <div class="log">${S.log}</div>
        <div style="display:flex;justify-content:center;margin-top:12px">${ladderHTML()}</div>
      </div>
      <div class="pile discard"><div class="stack">◆</div>Discard<br><b>${S.discard.length}</b></div>
    </div>
    <div class="player-row">
      <div class="me-box">
        <div class="me-name">You · the Challenger</div>
        <div class="hpbar me"><i style="width:${Math.max(0, S.hp / S.maxHp * 100)}%"></i>
          <span>♥ ${Math.max(0, S.hp)} / ${S.maxHp}</span></div>
        ${badges(S.guard, 0, 0)}
        <div class="energy">${Array.from({ length: Math.max(S.maxEnergy, S.energy) }, (_, i) =>
          `<div class="orb ${i < S.energy ? '' : 'spent'}"></div>`).join('')}
          <span>Energy ${S.energy}/${S.maxEnergy}</span></div>
      </div>
      <div class="score-box">Turn <b>${S.turn}</b> · Score <b>${S.score}</b><br>
        Deck <b>${S.deck.length}</b> cards</div>
      <button class="btn" id="end-turn" ${S.busy ? 'disabled' : ''}>End turn ⏎</button>
    </div>
    <div class="hand">${hand || '<div class="log">No cards in hand — end your turn.</div>'}</div>
  </div>`;
  felt.querySelectorAll('.hand .card').forEach(el => {
    el.onclick = () => playCard(Number(el.dataset.idx), el);
    el.onkeydown = e => { if (e.key === 'Enter') playCard(Number(el.dataset.idx), el); };
  });
  document.getElementById('end-turn').onclick = endTurn;
}
function renderDraft() {
  felt.innerHTML = `<div class="screen panel-wrap">
    <div class="trophy">♛</div>
    <div class="panel-title">${esc(foe().name)} yields!</div>
    <div class="panel-sub">The table applauds. Draft one card into your deck, mend 8 HP,
      and face <b>${esc(FOES[S.foeIdx + 1].name)}</b> next. Score so far: <b>${S.score}</b>.</div>
    <div class="draft-row">${S.draft.map(id => cardHTML(id)).join('')}</div>
    <button class="btn ghost" id="skip-draft">Skip draft (+40 score)</button>
  </div>`;
  felt.querySelectorAll('.draft-row .card').forEach(el => {
    el.onclick = () => { sfx.fate(); S.deck.push(el.dataset.id); nextDuel(); };
  });
  document.getElementById('skip-draft').onclick = () => { S.score += 40; nextDuel(); };
  say('Duel won. Choose a card to draft.');
}
function renderEnd(won) {
  felt.innerHTML = `<div class="screen panel-wrap">
    <div class="trophy">${won ? '♚' : '♟'}</div>
    <div class="panel-title">${won ? 'The House is beaten!' : 'The House collects.'}</div>
    <div class="panel-sub">${won
      ? 'Every coin on the table slides your way. Gilded Fates, indeed — tonight they were yours.'
      : `${esc(foe().name)} sweeps your cards aside. Shuffle up, challenger — the table remembers a brave loser.`}</div>
    <div class="stat-grid">
      <div class="stat"><b>${S.score}</b><span>Final score</span></div>
      <div class="stat"><b>${S.foeIdx + (won ? 1 : 0)} / ${FOES.length}</b><span>Duels won</span></div>
      <div class="stat"><b>${S.deck.length}</b><span>Deck size</span></div>
      <div class="stat"><b>${Math.max(S.best, S.score)}</b><span>Best score</span></div>
    </div>
    <button class="btn" id="again">${won ? 'Defend the table' : 'Challenge again'}</button>
  </div>`;
  document.getElementById('again').onclick = () => { sfx.click(); newRun(); };
  say(won ? 'Victory. The House is beaten.' : 'Defeat. The House collects.');
}

/* ---------------- flow ---------------- */
function newRun() {
  rng = makeRng(seed + Math.floor(Math.random() * 1e9));
  Object.assign(S, {
    foeIdx: 0, deck: STARTER_DECK.slice(), hp: S.maxHp, score: 0,
  });
  startDuel();
}
function startDuel() {
  const f = foe();
  Object.assign(S, {
    screen: 'battle', draw: shuffle(rng, S.deck), hand: [], discard: [],
    guard: 0, foeHp: f.hp, foeMaxHp: f.hp, foeGuard: 0, foeBurn: 0, foeWeak: 0,
    intentI: 0, turn: 1, busy: false,
  });
  log(`<b>${esc(f.name)}</b> takes the far seat. “${esc(f.title)}.” Your move, challenger.`);
  startTurn(true);
}
function nextDuel() {
  S.foeIdx++;
  S.hp = Math.min(S.maxHp, S.hp + 8);
  startDuel();
}
function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!S.draw.length) { S.draw = shuffle(rng, S.discard); S.discard = []; }
    if (S.draw.length && S.hand.length < 9) S.hand.push(S.draw.pop());
  }
}
function startTurn(first = false) {
  S.maxEnergy = Math.min(6, 2 + S.turn);
  S.energy = S.maxEnergy;
  S.guard = 0;
  S.playedHouses = {}; S.fateDone = {};
  if (S.foeBurn > 0 && !first) { /* burn ticks on foe turn end */ }
  drawCards(first ? 5 : Math.max(0, 5 - S.hand.length));
  sfx.draw();
  render();
  say(`Your turn ${S.turn}. ${S.hp} HP, ${S.energy} energy, ${S.hand.length} cards.`);
}
function floatNum(text, color, xPct, yPct) {
  const el = document.createElement('div');
  el.className = 'float-num'; el.textContent = text; el.style.color = color;
  el.style.left = xPct + '%'; el.style.top = yPct + '%';
  felt.appendChild(el); setTimeout(() => el.remove(), 1100);
}
function damageFoe(n, pierce = false) {
  let dealt = n;
  if (!pierce && S.foeGuard > 0) {
    const soaked = Math.min(S.foeGuard, n);
    S.foeGuard -= soaked; dealt = n - soaked;
  }
  S.foeHp -= dealt;
  S.score += dealt * 2;
  floatNum(dealt > 0 ? `−${dealt}` : 'Guarded', dealt > 0 ? '#ff9a7a' : '#cdeeff', 56, 20);
  return dealt;
}
function checkFoeDown() {
  if (S.foeHp > 0) return false;
  S.score += 150 + S.hp * 3 + S.foeIdx * 100;
  if (S.foeIdx === FOES.length - 1) {
    S.screen = 'victory'; sfx.win();
    S.best = Math.max(S.best, S.score);
    localStorage.setItem('gilded-fates-best', String(S.best));
  } else {
    const pool = shuffle(rng, CARDS.map(c => c.id));
    S.draft = [...new Set(pool)].slice(0, 3);
    S.screen = 'draft'; sfx.win();
  }
  render();
  return true;
}
function triggerFate(house) {
  const h = HOUSES[house];
  sfx.fate();
  const el = document.createElement('div');
  el.className = 'fate-banner';
  el.textContent = `${h.glyph} ${h.name} Fate!`;
  felt.appendChild(el); setTimeout(() => el.remove(), 1300);
  S.score += 25;
  if (house === 'ember') damageFoe(3);
  if (house === 'tide') drawCards(2);
  if (house === 'thorn') S.guard += 6;
  if (house === 'gilt') S.energy += 1;
  log(`<b>${h.name} Fate</b> — ${h.fate}.`);
}
function playCard(idx, el) {
  if (S.screen !== 'battle' || S.busy) return;
  const id = S.hand[idx]; if (!id) return;
  const c = byId[id];
  if (c.cost > S.energy) {
    el?.classList.add('shake'); sfx.hurt();
    log(`Not enough Energy for <b>${esc(c.name)}</b> (cost ${c.cost}).`);
    render(); return;
  }
  S.energy -= c.cost;
  S.hand.splice(idx, 1);
  S.discard.push(id);
  sfx.play();
  let msg = `You play <b>${esc(c.name)}</b>.`;
  if (c.kind === 'strike') { damageFoe(c.n); sfx.hit(); }
  if (c.kind === 'pierce') { damageFoe(c.n, true); sfx.hit(); }
  if (c.kind === 'guard') { S.guard += c.n; sfx.guard(); floatNum(`⛨ +${c.n}`, '#cdeeff', 20, 62); }
  if (c.kind === 'draw') drawCards(c.n);
  if (c.kind === 'heal') { S.hp = Math.min(S.maxHp, S.hp + c.n); sfx.heal(); floatNum(`♥ +${c.n}`, '#9fe8b1', 20, 62); }
  if (c.kind === 'burn') { S.foeBurn = Math.max(S.foeBurn, c.n); sfx.hit(); }
  if (c.kind === 'weaken') { damageFoe(c.n); S.foeWeak = 3; sfx.hit(); }
  if (c.kind === 'energy') S.energy += c.n;
  if (c.kind === 'drain') {
    damageFoe(c.n); sfx.hit();
    const heal = c.id === 'midas-touch' ? 6 : 4;
    S.hp = Math.min(S.maxHp, S.hp + heal); sfx.heal();
  }
  if (c.bonus === 'draw1') drawCards(1);
  if (c.bonus === 'heal6') S.hp = Math.min(S.maxHp, S.hp + 6);
  if (c.bonus === 'hit4') damageFoe(4);
  if (c.bonus === 'energy1') S.energy += 1;
  log(msg);
  S.playedHouses[c.house] = (S.playedHouses[c.house] || 0) + 1;
  if (S.playedHouses[c.house] === 2 && !S.fateDone[c.house]) {
    S.fateDone[c.house] = true;
    render(); triggerFate(c.house);
  }
  if (checkFoeDown()) return;
  render();
}
function endTurn() {
  if (S.screen !== 'battle' || S.busy) return;
  S.busy = true;
  S.discard.push(...S.hand); S.hand = [];
  render();
  setTimeout(foeTurn, shot ? 0 : 650);
}
function foeTurn() {
  const [kind, n] = intent();
  S.foeGuard = 0;
  if (S.foeBurn > 0) {
    S.foeHp -= S.foeBurn; S.score += S.foeBurn * 2;
    floatNum(`♨ −${S.foeBurn}`, '#ffb37a', 56, 20);
    log(`Burn bites <b>${esc(foe().name)}</b> for ${S.foeBurn}.`);
    if (checkFoeDown()) return;
  }
  if (kind === 'strike') {
    const raw = Math.max(0, n - S.foeWeak);
    const soaked = Math.min(S.guard, raw);
    S.guard -= soaked;
    const dealt = raw - soaked;
    S.hp -= dealt;
    if (dealt > 0) { sfx.hurt(); floatNum(`−${dealt}`, '#ff7a6b', 20, 62); }
    else sfx.guard();
    log(dealt > 0
      ? `<b>${esc(foe().name)}</b> strikes for ${raw} — ${dealt} gets through.`
      : `<b>${esc(foe().name)}</b> strikes for ${raw} — your Guard holds.`);
  } else if (kind === 'guard') {
    S.foeGuard = n; sfx.guard();
    log(`<b>${esc(foe().name)}</b> raises ${n} Guard.`);
  } else if (kind === 'mend') {
    S.foeHp = Math.min(S.foeMaxHp, S.foeHp + n); sfx.heal();
    log(`<b>${esc(foe().name)}</b> mends ${n} HP.`);
  } else {
    log(`<b>${esc(foe().name)}</b> gathers strength… brace yourself.`);
    sfx.click();
  }
  S.foeWeak = 0;
  S.intentI++;
  S.busy = false;
  if (S.hp <= 0) {
    S.screen = 'defeat'; sfx.lose();
    S.best = Math.max(S.best, S.score);
    localStorage.setItem('gilded-fates-best', String(S.best));
    render(); return;
  }
  S.turn++;
  startTurn();
}
document.addEventListener('keydown', e => {
  if (S.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { newRun(); return; }
  if (S.screen !== 'battle') return;
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endTurn(); }
  const n = Number(e.key);
  if (n >= 1 && n <= 9) playCard(n - 1, felt.querySelectorAll('.hand .card')[n - 1]);
});

/* ---------------- screenshot setups (real renders, seeded) ---------------- */
function setupShot(name) {
  rng = makeRng(seed);
  if (name === 'title') { S.screen = 'title'; S.best = 1840; render(); return; }
  Object.assign(S, {
    deck: [...STARTER_DECK, 'wildfire', 'riptide', 'jackpot', 'briar-wall'],
    hp: 31, score: 640,
  });
  if (name === 'battle') {
    S.foeIdx = 2; startDuel();
    S.foeHp = 38; S.foeGuard = 6; S.foeBurn = 3; S.guard = 8; S.turn = 4;
    S.maxEnergy = 5; S.energy = 4; S.intentI = 2; // charging
    S.hand = ['wildfire', 'tide-cut', 'briar-wall', 'coin-toss', 'pyre-brand', 'jackpot'];
    S.draw = S.deck.slice(0, 9); S.discard = S.deck.slice(9, 13);
    log('A <b>15-damage strike</b> is coming. Two Ember cards would trigger the <b>Ember Fate</b>…');
    render(); return;
  }
  if (name === 'draft') {
    S.foeIdx = 1; S.screen = 'draft';
    S.draft = ['wildfire', 'deep-current', 'midas-touch'];
    render(); return;
  }
  if (name === 'victory') {
    S.foeIdx = FOES.length - 1; S.screen = 'victory'; S.score = 2415; S.best = 2415; S.hp = 17;
    render(); return;
  }
  if (name === 'defeat') {
    S.foeIdx = 3; S.screen = 'defeat'; S.score = 1180; S.best = 1840; S.hp = 0;
    render(); return;
  }
  render();
}
if (shot) setupShot(shot); else render();
