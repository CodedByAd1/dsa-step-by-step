"""Runs the backtracking and branch and bound programs in Python on random inputs, and checks them against simple methods."""
import random
from itertools import combinations, permutations
from math import factorial, inf
from helpers import load

random.seed(32)
queens, queens_fast = load("n-queens", "readable"), load("n-queens", "optimized")
for n in range(1, 9):
    q = queens.solve_queens(n)
    assert (q is None) == (n in (2, 3))
    if q:
        assert len(q) == n and all(q[a] != q[b] and abs(q[a] - q[b]) != b - a for a, b in combinations(range(n), 2))
assert [queens_fast.count_queens(n) for n in range(1, 9)] == [1, 0, 0, 2, 10, 4, 40, 92]

subsets = load("sum-of-subsets", "readable")
trip = load("hamiltonian-cycle", "readable")
colouring = load("graph-colouring", "readable")
orders = [load("permutations", v).permutations for v in ("readable", "optimized")]
maze = load("rat-in-a-maze", "readable")
knight = load("knights-tour", "readable")
bag = load("0-1-knapsack-branch-and-bound", "readable")
jobs_of = load("job-sequencing-with-deadlines-branch-and-bound", "readable")
tour = load("travelling-salesman-branch-and-bound", "readable")


def choices(items):
    return [c for k in range(len(items) + 1) for c in combinations(range(len(items)), k)]


for n in range(6):
    for f in orders:
        assert {tuple(p) for p in f(range(n))} == set(permutations(range(n))) and sum(1 for _ in f(range(n))) == factorial(n)

for n in (5, 6, 8):
    board = knight.knights_tour(n, 0, 0)
    at = {k: (r, c) for r, row in enumerate(board) for c, k in enumerate(row)}
    assert sorted(at) == list(range(1, n * n + 1))
    assert all((at[k][0] - at[k + 1][0]) ** 2 + (at[k][1] - at[k + 1][1]) ** 2 == 5 for k in range(1, n * n))

for _ in range(200):
    n = random.randint(1, 7)
    numbers = [random.randint(1, 15) for _ in range(n)]
    goal = random.randint(1, 40)
    assert sorted(subsets.subsets_with_sum(numbers, goal)) == sorted(sorted(numbers[i] for i in c) for c in choices(numbers) if sum(numbers[i] for i in c) == goal)

    near = [[] for _ in range(n)]
    for a, b in combinations(range(n), 2):
        if random.random() < 0.55:
            near[a].append(b)
            near[b].append(a)
    way = trip.hamiltonian_cycle(near)
    exists = n > 2 and any(all(b in near[a] for a, b in zip((0,) + p, p + (0,))) for p in permutations(range(1, n)))
    assert (way is not None) == exists
    if way:
        assert sorted(way[:-1]) == list(range(n)) and all(b in near[a] for a, b in zip(way, way[1:]))

    m, colour = colouring.fewest_colours(near)
    assert max(colour) == m == len(set(colour)) and all(colour[a] != colour[b] for a in range(n) for b in near[a])
    order = random.sample(range(n), n)
    greedy = {}
    for v in order:
        greedy[v] = min(set(range(1, n + 1)) - {greedy.get(u) for u in near[v]})
    assert m <= max(greedy.values())

    h, w = random.randint(1, 7), random.randint(2, 7)
    rows = ["".join("#" if random.random() < 0.3 and (r, c) not in ((0, 0), (h - 1, w - 1)) else "." for c in range(w)) for r in range(h)]
    seen, todo = {(0, 0)}, [(0, 0)]
    for r, c in todo:
        for f in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= f[0] < h and 0 <= f[1] < w and rows[f[0]][f[1]] == "." and f not in seen:
                seen.add(f)
                todo.append(f)
    way = maze.solve_maze(rows)
    assert (way is not None) == ((h - 1, w - 1) in seen)
    if way:
        assert way[-1] == (h - 1, w - 1) and all(rows[r][c] == "." for r, c in way) and all(abs(a - c) + abs(b - d) == 1 for (a, b), (c, d) in zip(way, way[1:]))

    items = [(random.randint(1, 12), random.randint(1, 50)) for _ in range(n)]
    size = random.randint(1, 30)
    value, chosen = bag.knapsack(items, size)
    fits = [c for c in choices(items) if sum(items[i][0] for i in c) <= size]
    assert value == max(sum(items[i][1] for i in c) for c in fits) == sum(items[i][1] for i in chosen) and tuple(chosen) in fits

    jobs = [(random.randint(1, 6), random.randint(1, 90)) for _ in range(n)]
    profit, chosen = jobs_of.job_sequencing(jobs)
    good = [c for c in choices(jobs) if all(d > hour for hour, d in enumerate(sorted(jobs[i][0] for i in c)))]
    assert profit == max(sum(jobs[i][1] for i in c) for c in good) == sum(jobs[i][1] for i in chosen)
    assert all(jobs[i][0] > hour for hour, i in enumerate(chosen))

    k = random.randint(2, 6)
    table = [[0 if a == b else random.randint(1, 40) if random.random() < 0.9 else inf for b in range(k)] for a in range(k)]
    length, way = tour.shortest_trip(table)
    assert length == min(sum(table[a][b] for a, b in zip((0,) + p, p + (0,))) for p in permutations(range(1, k)))
    if way:
        assert sum(table[a][b] for a, b in zip(way, way[1:])) == length and sorted(way[:-1]) == list(range(k))

puzzle = load("15-puzzle", "readable")
puzzle_fast = load("15-puzzle", "optimized")
for _ in range(25):
    board = list(puzzle.GOAL)
    for _ in range(random.randint(0, 14)):
        board = list(random.choice(list(puzzle.slides(board)))[1])
    a, b = puzzle.solve(board), puzzle_fast.solve(board)
    assert len(a) == len(b)
    for tiles in (a, b):
        now = tuple(board)
        for t in tiles:
            now = dict(puzzle.slides(now))[t]
        assert now == puzzle.GOAL

sudokus = [load("sudoku", v) for v in ("readable", "optimized")]
for _ in range(6):
    digits = random.sample(range(1, 10), 9)
    rows = [b * 3 + r for b in random.sample(range(3), 3) for r in random.sample(range(3), 3)]
    whole = [[digits[(3 * (r % 3) + r // 3 + c) % 9] for c in range(9)] for r in rows]
    for s in sudokus:
        grid = [[d if random.random() < 0.45 else 0 for d in row] for row in whole]
        given = [row[:] for row in grid]
        assert s.solve(grid)
        full = set(range(1, 10))
        assert all(set(row) == full for row in grid) and all({row[c] for row in grid} == full for c in range(9))
        assert all({grid[r // 3 * 3 + i // 3][r % 3 * 3 + i % 3] for i in range(9)} == full for r in range(9))
        assert all(g in (0, d) for a, b in zip(given, grid) for g, d in zip(a, b))
    broken = [[0] * 9 for _ in range(9)]
    broken[0] = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    broken[4][0] = 9
    before = [row[:] for row in broken]
    for s in sudokus:
        assert not s.solve(broken) and broken == before

print("backtracking ok")
