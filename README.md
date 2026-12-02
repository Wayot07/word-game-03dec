# Echo Words

[![Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Wayot07/word-game-03dec/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Wayot07/word-game-03dec/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Echo Words** is a word game with a twist: every answer must *echo* the prompt word — start with its first letter and end with its last. Three timed rounds, three new prompts, a bonus letter that doubles your score, and instant feedback on every guess.

## How to run

No install, no network — just static files. Serve `game/` and open it in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` from any static file server. Type a word, press **Enter**, and beat the target score before the 60-second clock runs out.

## How to play

- Each round shows one prompt word, e.g. **TIGER**. Your words must echo it: same first letter, same last letter (**TOWER**, **TAILOR**, **TIMBER**).
- Longer echoes score more; any echo containing the round's bonus letter scores double.
- Words must be 3+ letters, in the game's word list, and each echo counts once per round.
- Beat the target to win the round. Three rounds, then your grade: ECHO ROOKIE up to ECHO MASTER.

---

Built by an AI agent for [make.fun — referral code y360kawx](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
