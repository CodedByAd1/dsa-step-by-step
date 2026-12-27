"""Runs the greedy and compression programs in Python on random inputs, and checks them against simple methods."""
import random
from itertools import combinations
from helpers import load

random.seed(29)


def subsets(items):
    return (s for k in range(len(items) + 1) for s in combinations(items, k))


bag = load("fractional-knapsack", "readable")
hall = load("activity-selection", "readable")
jobs = [load("job-sequencing-with-deadlines-greedy", v) for v in ("readable", "optimized")]
for _ in range(200):
    items = [(random.randint(1, 20), random.randint(1, 60)) for _ in range(random.randint(1, 8))]
    size = random.randint(1, 60)
    total, taken = bag.fractional_knapsack(items, size)
    pieces = sorted((v / w for w, v in items for _ in range(w)), reverse=True)[:size]
    assert abs(total - sum(pieces)) < 1e-6 and abs(sum(items[i][1] * p / items[i][0] for i, p in taken.items()) - total) < 1e-6

    times = [(a, a + random.randint(1, 6)) for a in (random.randint(0, 15) for _ in range(random.randint(0, 8)))]
    chosen = hall.select_activities(times)
    apart = lambda s: all(a[1] <= b[0] or b[1] <= a[0] for a, b in combinations(s, 2))
    assert apart(chosen) and len(chosen) == max(len(s) for s in subsets(times) if apart(s))

    work = [(random.randint(1, 6), random.randint(1, 90)) for _ in range(random.randint(1, 8))]
    best = max(sum(p for _, p in s) for s in subsets(work) if all(d > i for i, (d, _) in enumerate(sorted(s))))
    for j in jobs:
        profit, hours = j.job_sequencing(work)
        done = [(h, k) for h, k in enumerate(hours) if k is not None]
        assert profit == best == sum(work[k][1] for _, k in done) and all(work[k][0] > h for h, k in done)


def least(a):
    if len(a) < 2:
        return 0
    return min(a[i] + a[j] + least([v for k, v in enumerate(a) if k not in (i, j)] + [a[i] + a[j]]) for i, j in combinations(range(len(a)), 2))


merge = load("optimal-merge-pattern", "readable")
huffman = load("huffman-coding", "readable")
for _ in range(60):
    sizes = [random.randint(1, 40) for _ in range(random.randint(1, 5))]
    assert merge.optimal_merge(sizes) == least(sizes)

runs, lzw, bwt, arithmetic = (load(t, "readable") for t in ("run-length-encoding", "lzw", "burrows-wheeler-transform", "arithmetic-coding"))
fast_bwt = load("burrows-wheeler-transform", "optimized")
lz77 = [load("lz77", v) for v in ("readable", "optimized")]
for _ in range(300):
    text = "".join(random.choice("ABCDEF"[:random.randint(1, 6)]) for _ in range(random.randint(1, 60)))
    codes = huffman.huffman_codes(text)
    bits = huffman.encode(text, codes)
    assert huffman.decode(bits, codes) == text
    counts = [text.count(c) for c in set(text)]
    if 1 < len(counts) < 6:
        assert len(bits) == least(counts)
    assert runs.decode(runs.encode(text)) == text
    assert lzw.decode(lzw.encode(text)) == text
    assert all(z.decode(z.encode(text)) == text for z in lz77)
    last = bwt.transform(text)
    assert last == fast_bwt.transform(text) and bwt.restore(last) == text
    parts = arithmetic.model(text)
    assert arithmetic.decode(arithmetic.encode(text, parts), len(text), parts) == text

print("greedy ok")
