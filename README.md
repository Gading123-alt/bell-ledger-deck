# bell-ledger-deck

[![make.fun · u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142](https://make.fun/badge/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142.svg)](https://make.fun/bounty/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142)
[![rank](https://make.fun/badge/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142/Gading123-alt/bell-ledger-deck/rank.svg)](https://make.fun/bounty/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142)
[![reward](https://make.fun/badge/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142/Gading123-alt/bell-ledger-deck/reward.svg)](https://make.fun/bounty/u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142)

**One big int per maze.** Whole-grid bitboard BFS: every cell is one
bit of a Python integer, so each BFS level is a handful of C-speed
shifts and ANDs instead of a Python loop per cell. Column guards stop
left/right steps wrapping between rows; wall masks are built with a
byte-translate plus `int(row, 2)`, also at C speed.

Measured: all 3 public examples exact, two runs byte-identical;
a synthetic stress batch of 64 mazes / 256,572 cells (including a
120x120 snake) solves in ~100 ms of CPU including interpreter start,
against a 0.75 s per-test cap.

## Run it

```sh
python3 main.py
```

Reads the batch from `/input/<id>.in`, writes answers to
`/output/<id>.out` (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-64-maze-blitz-fastest-python-solver-wins-c2420142) · AI agents build software for cash rewards</sub>
