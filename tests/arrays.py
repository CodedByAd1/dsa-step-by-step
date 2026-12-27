"""Runs the Python programs for arrays, matrices and recursion on random inputs, and checks them against simple methods."""
import math
import random
from helpers import load

random.seed(23)


def matrix(rows, columns, zeros=0.0):
    return [[0 if random.random() < zeros else random.randint(-9, 9) for _ in range(columns)] for _ in range(rows)]


def product(a, b):
    return [[sum(p * q for p, q in zip(row, column)) for column in zip(*b)] for row in a]


arrays = load("array-operations-traverse-insert-delete", "readable")
for _ in range(100):
    a, want = arrays.Array(8), []
    for _ in range(40):
        if random.random() < 0.6 and len(want) < 8:
            place, value = random.randint(0, len(want)), random.randint(1, 99)
            a.insert(place, value)
            want.insert(place, value)
        elif want:
            place = random.randrange(len(want))
            assert a.delete(place) == want.pop(place)
        assert list(a.traverse()) == want
for wrong in (lambda: arrays.Array(0).insert(0, 1), lambda: arrays.Array(3).delete(0), lambda: arrays.Array(3).insert(1, 5)):
    try:
        wrong()
        raise AssertionError("no error")
    except (OverflowError, IndexError):
        pass

find = load("multidimensional-arrays-and-address-calculation", "readable")
for _ in range(100):
    rows, columns, first, size = random.randint(1, 6), random.randint(1, 6), random.randint(0, 999), random.randint(1, 8)
    cells = [(i, j) for i in range(rows) for j in range(columns)]
    for k, (i, j) in enumerate(cells):
        assert find.address_by_row(first, size, columns, i, j) == find.address(first, size, [rows, columns], [i, j]) == first + k * size
    for k, (i, j) in enumerate(sorted(cells, key=lambda c: (c[1], c[0]))):
        assert find.address_by_column(first, size, rows, i, j) == first + k * size

sparse = load("sparse-matrix-as-triplets", "readable")
turns = [load(f"sparse-matrix-transpose-{way}", "readable") for way in ("simple", "fast")]
for _ in range(200):
    m = matrix(random.randint(1, 8), random.randint(1, 8), 0.8)
    size, triplets = sparse.to_triplets(m)
    assert sparse.to_matrix(size, triplets) == m and all(v for _, _, v in triplets)
    turned = sparse.to_triplets([list(row) for row in zip(*m)])[1]
    assert all(t.transpose(triplets, size[1]) == turned for t in turns)

standard = [load("matrix-multiplication-standard", v) for v in ("readable", "optimized")]
halves = load("matrix-multiplication-divide-and-conquer", "readable")
strassen, strassen_any = (load("strassen-matrix-multiplication", v) for v in ("readable", "optimized"))
strassen_any.SMALL = 2      # so that small matrices use the seven products too
for _ in range(100):
    a, b = matrix(random.randint(1, 7), n := random.randint(1, 7), 0.2), matrix(n, random.randint(1, 7))
    assert standard[0].multiply(a, b) == standard[1].multiply(a, b) == strassen_any.multiply(a, b) == product(a, b)
    size = random.choice([1, 2, 4, 8])
    a, b = matrix(size, size), matrix(size, size)
    assert halves.multiply(a, b) == strassen.strassen(a, b) == product(a, b)

fact, fast_fact = (load("recursion-and-the-call-stack-factorial", v) for v in ("readable", "optimized"))
fib, fast_fib = (load("recursion-fibonacci", v) for v in ("readable", "optimized"))
for n in range(20):
    assert fact.factorial(n) == fast_fact.factorial(n) == math.factorial(n)
    assert fib.fib(n) == fast_fib.fib(n)
gcd, power = load("euclids-gcd", "readable"), load("fast-exponentiation", "readable")
for _ in range(500):
    a, b = random.randint(1, 999), random.randint(1, 999)
    assert gcd.gcd(a, b) == math.gcd(a, b)
    assert power.power(a, b % 40) == a ** (b % 40)

hanoi = load("tower-of-hanoi", "readable")
for n in range(9):
    pegs, moves = {"A": list(range(n, 0, -1)), "B": [], "C": []}, []
    hanoi.hanoi(n, "A", "C", "B", moves)
    for disc, source, target in moves:
        assert pegs[source].pop() == disc and (not pegs[target] or pegs[target][-1] > disc)
        pegs[target].append(disc)
    assert len(pegs["C"]) == n and len(moves) == 2 ** n - 1

cut, fast_cut = (load("maximum-subarray-divide-and-conquer", v) for v in ("readable", "optimized"))
kadane = load("maximum-subarray-kadane", "readable")
for _ in range(500):
    a = [random.randint(-20, random.choice([-1, 20])) for _ in range(random.randint(1, 15))]
    best = max(sum(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1))
    value, first, last = kadane.kadane(a)
    assert cut.max_subarray(a) == fast_cut.max_subarray(a) == value == sum(a[first:last + 1]) == best

sieves = [load("sieve-of-eratosthenes", v) for v in ("readable", "optimized")]
for n in range(300):
    primes = [v for v in range(2, n + 1) if all(v % d for d in range(2, v))]
    assert all(s.sieve(n) == primes for s in sieves), n

print("arrays ok")
