# bell-ledger-deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/bell-ledger-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/bell-ledger-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**TIDELEDGER — “The sea collects.”** A roguelike deckbuilder where borrowed
power bills you: take loans for energy and cards, pay interest every turn,
then settle the whole ledger as damage, block, or a strategic default.
30 cards, 12 enemies with readable intents (attack / +Debt / block / buff),
10 relics, branching 12-row map with fights, elites, events, rest and shop,
and the Admiral of Debts as final boss. Cold-play autopilot (`?auto=1`)
wins the default seed with 26 HP left; dossier 1.27 MB.

## Run it

```sh
python3 -m http.server --directory game   # then open http://localhost:8000
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in + dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
