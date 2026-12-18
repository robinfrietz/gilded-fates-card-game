// Gilded Fates card pool. Four houses, told apart by colour AND shape:
// Ember (flame, vermilion), Tide (wave, azure), Thorn (leaf, verdigris),
// Gilt (sun-coin, gold). Every card is an original name and effect.
export const HOUSES = {
  ember: { name: 'Ember', glyph: '▲', color: '#e4572e', deep: '#7a2410', fate: '+3 damage to the foe' },
  tide:  { name: 'Tide',  glyph: '●', color: '#2e86e4', deep: '#123a63', fate: 'draw 2 cards' },
  thorn: { name: 'Thorn', glyph: '◆', color: '#2fa36b', deep: '#11402a', fate: 'gain 6 Guard' },
  gilt:  { name: 'Gilt',  glyph: '★', color: '#d9a521', deep: '#6b4d05', fate: 'gain 1 Energy' },
};

// kind: strike | guard | draw | heal | burn | weaken | energy | drain | pierce
export const CARDS = [
  { id: 'cinder-jab',    house: 'ember', cost: 1, kind: 'strike', n: 6,  name: 'Cinder Jab',    art: '✦', text: 'Deal 6 damage.' },
  { id: 'furnace-swing', house: 'ember', cost: 2, kind: 'strike', n: 11, name: 'Furnace Swing', art: '☀', text: 'Deal 11 damage.' },
  { id: 'pyre-brand',    house: 'ember', cost: 1, kind: 'burn',   n: 3,  name: 'Pyre Brand',    art: '♨', text: 'Burn 3: foe takes 3 at each turn start, 3 turns.' },
  { id: 'ashen-ward',    house: 'ember', cost: 1, kind: 'guard',  n: 7,  name: 'Ashen Ward',    art: '⛨', text: 'Gain 7 Guard.' },
  { id: 'wildfire',      house: 'ember', cost: 3, kind: 'strike', n: 17, name: 'Wildfire',      art: '♜', text: 'Deal 17 damage.' },
  { id: 'ember-dance',   house: 'ember', cost: 0, kind: 'draw',   n: 1,  name: 'Ember Dance',   art: '❧', text: 'Draw 1 card.' },
  { id: 'glass-dagger',  house: 'ember', cost: 1, kind: 'pierce', n: 5,  name: 'Glass Dagger',  art: '†', text: 'Deal 5 damage through Guard.' },
  { id: 'tide-cut',      house: 'tide',  cost: 1, kind: 'strike', n: 5,  name: 'Tide Cut',      art: '≈', text: 'Deal 5 damage. Draw 1.', bonus: 'draw1' },
  { id: 'undertow',      house: 'tide',  cost: 2, kind: 'weaken', n: 4,  name: 'Undertow',      art: '∿', text: 'Deal 4. Foe Weak: −3 damage next turn.' },
  { id: 'mirror-pool',   house: 'tide',  cost: 1, kind: 'guard',  n: 6,  name: 'Mirror Pool',   art: '◐', text: 'Gain 6 Guard. Draw 1.', bonus: 'draw1' },
  { id: 'deep-current',  house: 'tide',  cost: 2, kind: 'draw',   n: 3,  name: 'Deep Current',  art: '≋', text: 'Draw 3 cards.' },
  { id: 'moonlit-mend',  house: 'tide',  cost: 2, kind: 'heal',   n: 9,  name: 'Moonlit Mend',  art: '☾', text: 'Heal 9.' },
  { id: 'riptide',       house: 'tide',  cost: 3, kind: 'strike', n: 14, name: 'Riptide',       art: '↯', text: 'Deal 14 damage. Draw 1.', bonus: 'draw1' },
  { id: 'thorn-lash',    house: 'thorn', cost: 1, kind: 'strike', n: 6,  name: 'Thorn Lash',    art: '✿', text: 'Deal 6 damage.' },
  { id: 'briar-wall',    house: 'thorn', cost: 2, kind: 'guard',  n: 13, name: 'Briar Wall',    art: '♣', text: 'Gain 13 Guard.' },
  { id: 'sap-siphon',    house: 'thorn', cost: 2, kind: 'drain',  n: 7,  name: 'Sap Siphon',    art: '❀', text: 'Deal 7. Heal 4.' },
  { id: 'seed-keeper',   house: 'thorn', cost: 1, kind: 'heal',   n: 6,  name: 'Seed Keeper',   art: '⚘', text: 'Heal 6.' },
  { id: 'overgrowth',    house: 'thorn', cost: 3, kind: 'guard',  n: 10, name: 'Overgrowth',    art: '♠', text: 'Gain 10 Guard. Heal 6.', bonus: 'heal6' },
  { id: 'nettle-rain',   house: 'thorn', cost: 2, kind: 'burn',   n: 2,  name: 'Nettle Rain',   art: '✤', text: 'Burn 2 and deal 4.', bonus: 'hit4' },
  { id: 'coin-toss',     house: 'gilt',  cost: 0, kind: 'energy', n: 1,  name: 'Coin Toss',     art: '◉', text: 'Gain 1 Energy.' },
  { id: 'gilded-blade',  house: 'gilt',  cost: 2, kind: 'strike', n: 10, name: 'Gilded Blade',  art: '⚔', text: 'Deal 10 damage.' },
  { id: 'vault-door',    house: 'gilt',  cost: 1, kind: 'guard',  n: 8,  name: 'Vault Door',    art: '⚿', text: 'Gain 8 Guard.' },
  { id: 'jackpot',       house: 'gilt',  cost: 2, kind: 'draw',   n: 2,  name: 'Jackpot',       art: '♞', text: 'Draw 2. Gain 1 Energy.', bonus: 'energy1' },
  { id: 'midas-touch',   house: 'gilt',  cost: 3, kind: 'drain',  n: 12, name: 'Midas Touch',   art: '♚', text: 'Deal 12. Heal 6.' },
  { id: 'tithe',         house: 'gilt',  cost: 1, kind: 'weaken', n: 3,  name: 'Tithe',         art: '⚖', text: 'Deal 3. Foe Weak: −3 damage next turn.' },
  { id: 'sun-coin',      house: 'gilt',  cost: 1, kind: 'heal',   n: 5,  name: 'Sun Coin',      art: '◎', text: 'Heal 5. Draw 1.', bonus: 'draw1' },
];
export const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

export const STARTER_DECK = [
  'cinder-jab', 'cinder-jab', 'thorn-lash', 'tide-cut', 'gilded-blade',
  'ashen-ward', 'mirror-pool', 'vault-door', 'briar-wall',
  'ember-dance', 'coin-toss', 'seed-keeper', 'pyre-brand', 'undertow',
];

// Five duelists of the Gilded Table, weakest to the House itself.
// intent cycle: [kind, amount] — strike / guard / charge(big strike next) / mend
export const FOES = [
  { name: 'Pell the Page',      title: 'Keeper of Small Coins', hp: 34, art: '♟', hue: '#8a6d3b',
    cycle: [['strike', 5], ['guard', 6], ['strike', 7]] },
  { name: 'Sister Marrow',      title: 'Thorn Confessor',       hp: 44, art: '♝', hue: '#2fa36b',
    cycle: [['strike', 7], ['mend', 5], ['strike', 9], ['guard', 8]] },
  { name: 'Captain Undertow',   title: 'Drowned Duelist',       hp: 54, art: '♞', hue: '#2e86e4',
    cycle: [['strike', 8], ['charge', 0], ['strike', 15], ['guard', 10]] },
  { name: 'The Furnace Widow',  title: 'Ember Matriarch',       hp: 64, art: '♛', hue: '#e4572e',
    cycle: [['strike', 10], ['strike', 12], ['guard', 12], ['charge', 0], ['strike', 18]] },
  { name: 'THE HOUSE',          title: 'It always wins. Almost.', hp: 80, art: '♚', hue: '#d9a521',
    cycle: [['strike', 12], ['guard', 14], ['strike', 14], ['mend', 8], ['charge', 0], ['strike', 22]] },
];
