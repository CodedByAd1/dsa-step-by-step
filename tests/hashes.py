"""Runs the Python programs for searching, selection and hashing against separate, simpler methods."""
import random
from helpers import load

random.seed(11)
HASH = "dictionary-and-hash-functions-division-multiplication-mid-square-folding"


def lists(count):
    for t in range(count):
        n = random.randint(1, 60)
        top = random.choice((5, 40, 10 ** 9))
        a = [random.randint(-top, top) for _ in range(n)]
        yield sorted(a) if t % 3 == 0 else sorted(a, reverse=True) if t % 3 == 1 else a


searches = [(load(f"{name}-search", v), f"{name}_search", name == "sequential") for name, v in
            (("sequential", "readable"), ("sequential", "optimized"), ("binary", "readable"), ("binary", "optimized"), ("jump", "readable"), ("interpolation", "readable"), ("exponential", "readable"))]
for a in lists(900):
    for x in (random.choice(a), random.randint(-45, 45), min(a) - 1, max(a) + 1, a[0], a[-1]):
        for module, name, any_order in searches:
            b = a if any_order else sorted(a)
            i = getattr(module, name)(b, x)
            assert b[i] == x if x in b else i == -1, (name, b, x)
for module, name, _ in searches: assert getattr(module, name)([], 3) == -1

pairs = load("finding-minimum-and-maximum-divide-and-conquer", "readable"), load("finding-minimum-and-maximum-divide-and-conquer", "optimized")
selects = [load(f"kth-smallest-{name}", v) for name, v in (("quickselect", "readable"), ("quickselect", "optimized"), ("randomized-select", "readable"), ("randomized-select", "optimized"), ("median-of-medians", "readable"), ("using-a-heap", "readable"), ("using-a-heap", "optimized"))]
near = load("approximate-selection-by-sampling", "readable")
for a in lists(900):
    k = random.randint(1, len(a))
    assert pairs[0].min_max(a, 0, len(a) - 1) == pairs[1].min_max(a) == (min(a), max(a))
    for s in selects: assert s.kth_smallest(a[:], k) == sorted(a)[k - 1], (s.__name__, a, k)
    assert near.approximate_select(a, k) in a
ranks = [near.approximate_select(list(range(2500)), 1000) for _ in range(300)]
assert abs(sum(ranks) / 300 - 1000) < 60
# The median of medians must stay fast on any list.
slow = list(range(20000))
assert selects[4].kth_smallest(slow, 7000) == 6999

TABLES = [("separate-chaining", "readable", 40), ("linear-probing", "readable", 10), ("linear-probing", "optimized", 10), ("double-hashing", "readable", 10), ("rehashing", "readable", 60), ("cuckoo-hashing", "readable", 40), ("quadratic-probing", "readable", 5), ("extendible-hashing", "readable", 60)]
for slug, version, room in TABLES:
    module = load(slug, version)
    make = module.ExtendibleHash if slug == "extendible-hashing" else module.HashTable
    for t in range(250):
        table, keys = make(), set()
        top = random.choice((30, 99, 10 ** 6))
        step = random.choice((1, 1, 11, 8))
        for _ in range(120):
            key = step * random.randint(0, top)
            what = random.random()
            if what < 0.5 and (key in keys or len(keys) < room):
                table.insert(key)
                keys.add(key)
            elif what < 0.75 and hasattr(table, "delete"):
                key = random.choice([key, *keys])
                table.delete(key)
                keys.discard(key)
            probe = random.choice([key, *keys])
            assert table.search(probe) == (probe in keys), (slug, version, probe, keys)
        assert all(table.search(k) for k in keys)

# A full table says so. Quadratic probing may say so earlier.
for slug, version, limit in (("linear-probing", "readable", 11), ("linear-probing", "optimized", 10), ("double-hashing", "readable", 11)):
    table = load(slug, version).HashTable()
    assert [table.insert(k) is not False for k in range(0, 13 * 11, 11)] == [True] * limit + [False] * (13 - limit)
table = load("quadratic-probing", "readable").HashTable()
assert [table.insert(k) for k in range(0, 88, 11)] == [True] * 6 + [False] * 2

universal, perfect = load("universal-hashing", "readable"), load("perfect-hashing", "readable")
for m in (2, 11, 100):
    met = sum(rule(5) == rule(5 + m) for rule in (universal.UniversalHash(m) for _ in range(6000)))
    assert met / 6000 < 1 / m + 0.03
for t in range(300):
    keys = random.sample(range(10 ** random.randint(2, 6)), random.randint(0, 40))
    table = perfect.PerfectHash(keys)
    assert all(table.search(k) for k in keys) and sum(len(places) for _, places in table.tables) < 4 * max(1, len(keys))
    assert not any(table.search(k) for k in random.sample(range(10 ** 6, 2 * 10 ** 6), 20))

h = load(HASH, "readable")
assert (h.division(1234, 97), h.multiplication(123456, 10000), h.mid_square(3205, 100), h.folding(123456, 1000)) == (70, 41, 72, 579)
for t in range(3000):
    key, m = random.randint(1, 999999), random.randint(2, 1000)
    assert all(0 <= f(key, m) < m for f in (h.division, h.multiplication, h.mid_square, h.folding))
names = h.Dictionary(7, h.folding)
model = {}
for t in range(300):
    key = random.randint(1, 60)
    names.set(key, t)
    model[key] = t
    assert all(names.get(k) == model.get(k) for k in range(1, 61))

small, large = load("bloom-filter", "readable"), load("bloom-filter", "optimized")
for t in range(300):
    seen, keys = small.BloomFilter(random.choice((16, 64))), random.sample(range(1000), random.randint(0, 6))
    for k in keys: seen.add(k)
    assert all(seen.check(k) for k in keys) and (keys or not seen.check(3))
for n in (0, 100, 3000):
    seen = large.BloomFilter(n)
    for k in range(n): seen.add(str(k))
    assert all(seen.check(str(k)) for k in range(n)) and sum(seen.check(k) for k in range(5000)) < 200
print("hashes ok")
