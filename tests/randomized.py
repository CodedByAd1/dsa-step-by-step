"""Runs the programs that use random numbers many times, and checks their answers and how often they are lucky."""
import random
from collections import Counter
from itertools import combinations, permutations

from helpers import load

random.seed(5)
lucky = load("las-vegas-and-monte-carlo-compared", "readable")
pi = load("estimating-pi", "readable")
prime, prime2 = load("miller-rabin-primality-test", "readable"), load("miller-rabin-primality-test", "optimized")
cut = load("kargers-minimum-cut", "readable")
product = load("freivalds-matrix-check", "readable")
cards = load("fisher-yates-shuffle", "readable")
pool, pool2 = load("reservoir-sampling", "readable"), load("reservoir-sampling", "optimized")


def even(counts, kinds, most_off=0.15):
    """Did everything come up about equally often?"""
    mean = sum(counts.values()) / kinds
    assert len(counts) == kinds and all(abs(c - mean) < most_off * mean for c in counts.values()), counts


boxes = [False, False, True, False]
assert all(boxes[lucky.las_vegas(boxes)[0]] for _ in range(500))
assert abs(sum(lucky.monte_carlo(boxes, 3) is None for _ in range(20000)) / 20000 - 0.75**3) < 0.02
assert lucky.monte_carlo([False] * 5, 9) is None
assert abs(pi.estimate_pi(200_000) - 3.14159) < 0.02

real = {n for n in range(2, 5000) if all(n % p for p in range(2, int(n**0.5) + 1))}
for n in range(5000):
    assert prime.is_probably_prime(n) == prime2.is_prime(n) == (n in real), n
for n in (2**61 - 1, 2**31 - 1, 18446744073709551557):
    assert prime.is_probably_prime(n) and prime2.is_prime(n) and not prime2.is_prime(n - 2 if n % 3 == 1 else n + 1)
assert not prime2.is_prime(3215031751) and not prime2.is_prime(3825123056546413051)       # fool the first few witnesses

for _ in range(150):
    n = random.randint(2, 7)
    nodes = "ABCDEFG"[:n]
    edges = [e for e in combinations(nodes, 2) if random.random() < 0.7] or [("A", "B")]
    best = min(sum((a in part) != (b in part) for a, b in edges) for size in range(1, n) for part in map(set, combinations(nodes, size)))
    found = cut.minimum_cut(nodes, edges, 200)
    assert len(found) == best, (edges, found)

missed = 0
for _ in range(400):
    n = random.randint(1, 5)
    a, b = [[[random.randint(-9, 9) for _ in range(n)] for _ in range(n)] for _ in "ab"]
    c = [[sum(a[i][k] * b[k][j] for k in range(n)) for j in range(n)] for i in range(n)]
    assert product.is_product(a, b, c)
    c[random.randrange(n)][random.randrange(n)] += random.choice((-1, 3))
    assert not product.is_product(a, b, c, 40)
    missed += product.is_product(a, b, c, 1)
assert 140 < missed < 260, missed           # one round misses a single mistake half of the time


def shuffled(cards_):
    cards.shuffle(cards_)
    return tuple(cards_)


even(Counter(shuffled([1, 2, 3, 4]) for _ in range(48_000)), 24)
cards.shuffle([])
for version in (pool, pool2):
    even(Counter(x for _ in range(20_000) for x in version.sample(range(10), 3)), 10)
    assert version.sample(range(2), 5) == [0, 1] and version.sample([], 2) == []
    assert all(len(set(version.sample(range(30), 7))) == 7 for _ in range(300))
print("randomized ok")
