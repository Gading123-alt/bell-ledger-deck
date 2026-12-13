import os

# Fastest exact maze solver: whole-grid bitboard BFS, no per-cell loop.
# One Python big int holds every cell; each BFS level is a handful of
# C-speed shifts/ands, so 250k cells cost milliseconds, not a Python
# loop per cell. Bit (N-1-p) is cell p (row-major), so moving up is
# a left shift by C and moving left is a left shift by 1.
WALL = bytes(49 if i == 35 else 48 for i in range(256))  # '#' -> '1'


def solve(rows, r, c):
    walls = 0
    for row in rows:
        walls = (walls << c) | int(row.translate(WALL), 2)
    grid = b"".join(rows)
    n = r * c
    full = (1 << n) - 1
    open_cells = full & ~walls
    start = 1 << (n - 1 - grid.index(83))   # 'S'
    goal = 1 << (n - 1 - grid.index(69))    # 'E'
    # Column guards: a left step from column 0 would wrap to the
    # previous row's last cell; mask those sources out first.
    col_last = full // ((1 << c) - 1)  # bits 0, c, 2c, ... = last column
    col0 = col_last << (c - 1)
    seen = start
    frontier = start
    dist = 0
    while frontier:
        if frontier & goal:
            return dist
        nxt = (
            ((frontier & ~col0) << 1)
            | ((frontier & ~col_last) >> 1)
            | (frontier << c)
            | (frontier >> c)
        ) & open_cells & ~seen
        seen |= nxt
        frontier = nxt
        dist += 1
    return -1


def main():
    in_dir = os.environ.get("MAKEFUN_INPUT_DIR", "/input")
    out_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    name = os.listdir(in_dir)[0]
    with open(os.path.join(in_dir, name), "rb") as fh:
        toks = fh.read().split()
    it = iter(toks)
    answers = []
    for _ in range(int(next(it))):
        r = int(next(it))
        c = int(next(it))
        rows = [next(it) for _ in range(r)]
        answers.append(str(solve(rows, r, c)))
    out_name = name.rsplit(".", 1)[0] + ".out"
    with open(os.path.join(out_dir, out_name), "w") as fh:
        fh.write("\n".join(answers))


if __name__ == "__main__":
    main()
