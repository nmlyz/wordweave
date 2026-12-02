# wordweave

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nmlyz/wordweave/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nmlyz/wordweave/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small browser word game: weave words into a crossword against the
clock. Type any real word and it must cross a word already on the board
at a matching letter — the crossword you build is the puzzle you solve.

## How to play

- Type any real word (3 letters or more) and press Enter. The game
  finds the best crossing for you and shows it as ghost tiles.
- Longer words, more crossings and side words score more. Words with the
  round's featured letter score double.
- A round lasts 120 seconds. Click a tile to anchor your next word
  there, use the Direction button to force across or down, and Hint to
  find a word that fits.
- A word cannot be woven twice, and every short word created across its
  path must be a real word too — real crossword rules.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network: the game is
static files under `game/` (word list included), and it plays with
keyboard and mouse.
