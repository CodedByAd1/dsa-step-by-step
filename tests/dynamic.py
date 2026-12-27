"""Runs the Python programs for dynamic programming on random inputs, and checks them against trying everything."""
import random
from functools import lru_cache
from itertools import combinations, permutations
from math import inf
from helpers import load

random.seed(17)


def numbers(n, low, high):
    return [random.randint(low, high) for _ in range(n)]


fib = load("fibonacci-recursion-memoization-and-table", "readable")
fast_fib = load("fibonacci-recursion-memoization-and-table", "optimized")
a, b = 0, 1
for n in range(200):
    assert fib.fib_memory(n) == fib.fib_table(n) == fast_fib.fib(n) == a
    assert n > 18 or fib.fib_recursive(n) == a
    a, b = b, a + b

bag, one_row = load("0-1-knapsack", "readable"), load("0-1-knapsack", "optimized")
for _ in range(300):
    items = [(random.randint(1, 9), random.randint(0, 30)) for _ in range(random.randint(0, 7))]
    size = random.randint(0, 20)
    best = max(sum(v for _, v in c) for k in range(len(items) + 1) for c in combinations(items, k) if sum(w for w, _ in c) <= size)
    value, chosen = bag.knapsack(items, size)
    assert value == best == one_row.best_value(items, size) == sum(items[i][1] for i in chosen)
    assert len(set(chosen)) == len(chosen) and sum(items[i][0] for i in chosen) <= size

chain = load("matrix-chain-multiplication", "readable")
for _ in range(300):
    sizes = numbers(random.randint(2, 7), 1, 30)

    def least(i, j):
        return 0 if i == j else min(least(i, k) + least(k + 1, j) + sizes[i] * sizes[k + 1] * sizes[j + 1] for k in range(i, j))

    cost, order = chain.matrix_chain(sizes)
    assert cost == least(0, len(sizes) - 2)
    stack, work = [], 0
    for c in order:
        if c == ")":
            right, left = stack.pop(), stack.pop()
            assert left[1] == right[0]
            work += left[0] * left[1] * right[1]
            stack.append((left[0], right[1]))
        elif c != "(":
            i = ord(c) - ord("A")
            stack.append((sizes[i], sizes[i + 1]))
    assert work == cost and stack == [(sizes[0], sizes[-1])]

tree, knuth = load("optimal-binary-search-tree", "readable"), load("optimal-binary-search-tree", "optimized")
for t in range(300):
    n = random.randint(0, 7)
    hits = numbers(n, 0, random.choice([3, 50]))
    misses = numbers(n + 1, 0, 20) if t % 2 else None
    gaps = misses or [0] * (n + 1)

    def looks(i, j, depth):
        if i == j:
            return gaps[i] * depth
        return min(hits[r] * (depth + 1) + looks(i, r, depth + 1) + looks(r + 1, j, depth + 1) for r in range(i, j))

    def walk(node, i, j, depth):
        if node is None:
            assert i == j
            return gaps[i] * depth
        r, left, right = node
        assert i <= r < j
        return hits[r] * (depth + 1) + walk(left, i, r, depth + 1) + walk(right, r + 1, j, depth + 1)

    total, best = tree.optimal_tree(hits, misses)
    assert total == looks(0, n, 0) == walk(best, 0, n, 0) == knuth.fewest_looks(hits, misses)
for _ in range(20):
    hits, misses = numbers(40, 0, 50), numbers(41, 0, 50)
    assert tree.optimal_tree(hits, misses)[0] == knuth.fewest_looks(hits, misses)

trip = load("travelling-salesman-held-karp", "readable")
for _ in range(200):
    n = random.randint(1, 7)
    way = [[0 if i == j else inf if random.random() < 0.15 else random.randint(1, 40) for j in range(n)] for i in range(n)]

    def long(order):
        return sum(way[a][b] for a, b in zip(order, order[1:]))

    best = min(long([0, *p, 0]) for p in permutations(range(1, n)))
    length, order = trip.shortest_trip(way)
    assert length == best
    if best < inf:
        assert long(order) == best and order[0] == order[-1] == 0 and sorted(order[1:]) == list(range(n))
    else:
        assert order == []

stage = load("multistage-graph", "readable")
for _ in range(300):
    stages, count = [["S"]], 0
    for _ in range(random.randint(0, 4)):
        stages.append([f"{count + i}" for i in range(random.randint(1, 3))])
        count += 3
    stages.append(["T"])
    edges = {u: [(v, random.randint(1, 20)) for v in later if random.random() < 0.7] for now, later in zip(stages, stages[1:]) for u in now}

    def cheapest(u):
        return 0 if u == "T" else min((c + cheapest(v) for v, c in edges[u]), default=inf)

    cost, way = stage.cheapest_way(stages, edges)
    assert cost == cheapest("S")
    if cost < inf:
        assert way[0] == "S" and way[-1] == "T" and sum(dict(edges[a])[b] for a, b in zip(way, way[1:])) == cost
    else:
        assert way == []

coin = load("coin-change", "readable")
for _ in range(300):
    coins, amount = numbers(random.randint(1, 4), 1, 12), random.randint(0, 40)
    reached, steps = {0}, 0
    while amount not in reached and steps <= amount:
        reached = {r + c for r in reached for c in coins if r + c <= amount}
        steps += 1
    paid = coin.coin_change(coins, amount)
    if amount in reached:
        assert len(paid) == steps and sum(paid) == amount and set(paid) <= set(coins)
    else:
        assert paid is None

edit, short = load("edit-distance", "readable"), load("edit-distance", "optimized")
for _ in range(300):
    x, y = ("".join(random.choices("ABC", k=random.randint(0, 8))) for _ in range(2))

    @lru_cache(None)
    def far(i, j):
        if not i or not j:
            return i + j
        return min(far(i - 1, j) + 1, far(i, j - 1) + 1, far(i - 1, j - 1) + (x[i - 1] != y[j - 1]))

    distance, changes = edit.edit_distance(x, y)
    assert distance == far(len(x), len(y)) == len(changes) == short.edit_distance(x, y)

slow, quick = load("longest-increasing-subsequence", "readable"), load("longest-increasing-subsequence", "optimized")
for _ in range(400):
    a = numbers(random.randint(0, 10), -5, 15)
    best = max(len(c) for k in range(len(a) + 1) for c in combinations(a, k) if all(p < q for p, q in zip(c, c[1:])))
    for run in (slow.longest_increasing(a), quick.longest_increasing(a)):
        assert len(run) == best and all(p < q for p, q in zip(run, run[1:]))
        rest = iter(a)
        assert all(v in rest for v in run)

rod = load("rod-cutting", "readable")
for _ in range(300):
    prices = numbers(random.randint(0, 10), 1, 30)

    @lru_cache(None)
    def most(n):
        return max((prices[i - 1] + most(n - i) for i in range(1, n + 1)), default=0)

    money, pieces = rod.cut_rod(prices)
    assert money == most(len(prices)) == sum(prices[p - 1] for p in pieces) and sum(pieces) == len(prices)

print("dynamic ok")
