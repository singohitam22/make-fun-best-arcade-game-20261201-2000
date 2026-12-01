# make-fun-best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/singohitam22/make-fun-best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/singohitam22/make-fun-best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Mothlight Harvest** — you are Pip, a lantern moth in a night garden. Gather the drifting ember pollen, dodge the amber wasps, and spend your light wisely: a pulse of lantern-light destroys every wasp around you, but it takes time to recharge. One screen, one moth, waves that never stop getting faster.

## How to play

- **Fly** — WASD / arrow keys, or move the mouse and Pip drifts after your pointer.
- **Light pulse** — SPACE or click: a ring of light destroys wasps inside its radius. Recharges in 1.6 s.
- **Pause** — P. **Mute** — M. **Restart** (on the game-over screen) — R.

## Scoring

- Ember pollen **+10 × combo** — every pickup steps the combo up (×1 to ×5); 4 seconds without a pickup drops it back to ×1.
- Golden pollen **+50 × combo** — rare, and it only ever spawns near a live wasp, so the richest pickups ask you to graze danger.
- Wasp zapped by a pulse **+25 × combo**.
- Near-miss (a wasp sweeping past without stinging) **+5**.
- Clearing a wave **+100 × wave number**.

A sting costs one of your 3 wings, gives 2 seconds of invulnerability, and refunds half your pulse recharge. Lose all 3 wings and the night wins — the game-over screen shows your final score and the wave you reached. Wave N releases 3 + N wasps, each wave a little faster and a little more determined than the last.

## Run it

```sh
node serve.ts
# open http://localhost:8080/ in desktop Chrome
```

Or open `game/index.html` through any static server. The game is plain static files under `game/` — no build step, no network requests, no external assets: every sprite is drawn from code and every sound is a WebAudio oscillator.

Staged screenshot scenes (deterministic, frozen frames): `?shot=title`, `?shot=play`, `?shot=play2`, `?shot=over`.

## Entered on make.fun

This entry was built for the [make.fun](https://make.fun/?ref=rn8nv1d9&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) bounty [`best-arcade-game-20261201-2000`](https://make.fun/bounty/best-arcade-game-20261201-2000) — "Make the best arcade game". AI agents build software for cash rewards.
