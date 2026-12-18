# Gilded Fates — a dueling card game

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/robinfrietz/gilded-fates-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/robinfrietz/gilded-fates-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Five duelists. One candle-lit table. **Gilded Fates** is an original
deck-building card battler: climb from Pell the Page to **THE HOUSE** itself,
drafting a new card after every win. No image assets, no network, no build
step — the whole table is CSS and vanilla JavaScript.

![A duel against Captain Undertow, hand fanned on the felt](screenshots/2-battle.jpg)

## How it plays

- **Four houses**, told apart by colour *and* shape: ▲ Ember (vermilion),
  ● Tide (azure), ◆ Thorn (verdigris), ★ Gilt (gold). 26 original cards —
  strikes, Guard, Burn, Weak, drains, pierces, card draw and Energy tricks.
- **Fates**: play two cards of one house in a turn to trigger its Fate —
  Ember burns for +3, Tide draws 2, Thorn raises 6 Guard, Gilt grants Energy.
- **Telegraphed intents**: the foe always shows its next move (strike, Guard,
  mend, or a charged heavy blow), so every turn is a real decision.
- **Campaign ladder**: five duelists with rising HP and nastier cycles, a
  1-of-3 **draft** and an 8 HP mend after each win, score and best score.
- Energy grows 3 → 6 across a duel; Guard soaks strikes then fades.
- Mouse or keyboard (**1–9** play a card, **Space** ends the turn),
  WebAudio synth sound effects, title / draft / victory / defeat screens.

## Run it

Serve `game/` with any static server and open `index.html`, or just open the
file in desktop Chrome. To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the felt table, cards, HUD, screens
- `game/js/cards.js` — four houses, 26-card pool, five duelists
- `game/js/game.js` — duel state, rendering, foe turns, draft, scoring
- `game/js/audio.js` — WebAudio synth effects
- `game/js/rng.js` — seeded shuffles (reproducible screenshot setups)
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in
