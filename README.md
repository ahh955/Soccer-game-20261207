# Harbour Lights Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/ahh955/Soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/ahh955/Soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A 5v5 harbour-night soccer game for the [make.fun best soccer game bounty](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600). Ember Rovers take on Harbour Blues under the lighthouse lights: two minutes, one derby, goals, confetti and a crowd that jumps when the net ripples.

Play it on [make.fun](https://make.fun/?ref=xsff4jzh&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) — or open `game/index.html` in a desktop browser. No build step, no network requests, plain static files.

## How to play

You are Ember Rovers number 4, the midfielder in the gold ring.

- **WASD / arrow keys** — move
- **Space or mouse click** — pass toward the aim (the dotted line shows the receiver)
- **X or Shift+click** — shoot at the goal (shots rise off the grass)
- **Shift** — sprint (watch the stamina bar, bottom left)
- **R** — restart the match

The match lasts 2 real minutes, shown as a 90-minute clock with halves. Win the ball, shape a move, shoot when you are close. The keeper dives at hard shots, defenders press the carrier, and a tackle after a long press knocks the ball loose.

## What is in the game

- A complete match: kickoff, two halves, goals with a celebration and confetti, full time, restart
- Passing that travels to a team-mate, shots that rise, stamina that rewards picking your moments
- A harbour ground: red/white lighthouse with a sweeping beam, boats with cabin lights, festoon lights, four floodlight towers, and a crowd drawn as people in tiered stands
- A compact scoreboard pill (codes, score, clock, half), numbered kits with a ball-carrier ring, and a sponsor strip

## Files

- `game/` — the game itself: `index.html`, `css/style.css`, and one clear job per script under `game/js/` (config, util, audio, match, physics, ai, input, detail, design, render, main)
- `screenshots/` — four real renders of the game (title, live play, goal, full time)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `LICENSE` — MIT

## Self-test

Open `game/index.html?autotest=1` in a browser: a scripted play-through (kickoff, move, pass, shot, goal, resume, full time, restart, stamina, mouse pass) reports pass/fail on the page.

## License

MIT — see [LICENSE](LICENSE).
