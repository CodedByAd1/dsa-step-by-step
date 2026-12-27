"""Runs the programs about ranges, intervals and points in Python on random inputs, and checks them against simple methods."""
import random
from helpers import load

random.seed(33)
prefix = load("prefix-sums-static-range-sum", "readable")
sum_trees = [load("segment-tree-range-sum", v).SegmentTree for v in ("readable", "optimized")]
least_trees = [load("segment-tree-range-minimum", v).SegmentTree for v in ("readable", "optimized")]
Fenwick = load("fenwick-tree", "readable").FenwickTree
Sparse = load("sparse-table", "readable").SparseTable
Blocks = load("square-root-decomposition", "readable").SqrtBlocks
Lazy = load("segment-tree-range-update-with-lazy-propagation", "readable").LazySegmentTree
Dynamic = load("dynamic-segment-tree", "readable").DynamicSegmentTree
Stab = load("segment-tree-for-intervals-stabbing-queries", "readable").IntervalSegmentTree
interval = load("interval-tree", "readable")
quad, ranges, boxes = (load(t, "readable") for t in ("point-quadtree", "range-tree", "r-tree"))
region, tv = load("region-quadtree", "readable"), load("tv-tree", "readable")


def some_range(n):
    a, b = random.randrange(n), random.randrange(n)
    return min(a, b), max(a, b)


for _ in range(300):
    a = [random.randint(-20, 99) for _ in range(random.randint(1, 20))]
    n = len(a)
    sums, sparse = prefix.prefix_sums(a), Sparse(a)
    for _ in range(10):
        i, j = some_range(n)
        assert prefix.range_sum(sums, i, j) == sum(a[i:j + 1])
        assert sparse.smallest(i, j) == min(a[i:j + 1])
    adders, mins, fenwick, lazy = [T(a) for T in (*sum_trees, Blocks)], [T(a) for T in least_trees], Fenwick(a), Lazy(a)
    b = a[:]
    for _ in range(20):
        i, j = some_range(n)
        if random.random() < 0.5:
            value = random.randint(-20, 99)
            for t in adders + mins:
                t.change(i, value)
            fenwick.add(i + 1, value - a[i])
            a[i] = value
            more = random.randint(-9, 9)
            lazy.add(i, j, more)
            b[i:j + 1] = [x + more for x in b[i:j + 1]]
        i, j = some_range(n)
        assert all(t.query(i, j) == sum(a[i:j + 1]) for t in adders) and fenwick.query(i + 1, j + 1) == sum(a[i:j + 1])
        assert all(t.query(i, j) == min(a[i:j + 1]) for t in mins)
        assert lazy.query(i, j) == sum(b[i:j + 1])

    size = random.choice([1, 7, 64, 10 ** 9])
    dynamic, puts = Dynamic(size), []
    for _ in range(10):
        puts.append((random.randint(1, size), random.randint(1, 99)))
        dynamic.add(*puts[-1])
        i, j = sorted((random.randint(1, size), random.randint(1, size)))
        assert dynamic.query(i, j) == sum(v for p, v in puts if i <= p <= j)

    spans = [tuple(sorted((random.randint(1, 16), random.randint(1, 16)))) for _ in range(random.randint(0, 12))]
    stab, tree = Stab(spans, 16), interval.build(spans)
    for place in range(1, 17):
        inside = [i for i, (s, e) in enumerate(spans) if s <= place <= e]
        assert sorted(stab.containing(place)) == inside
        assert interval.containing(tree, place) == sorted(spans[i] for i in inside)

    top = random.choice([4, 20, 100])
    points = list({(random.randint(0, top), random.randint(0, top)) for _ in range(random.randint(1, 25))})
    random.shuffle(points)
    q = r = None
    for p in points:
        q, r = quad.insert(q, *p), boxes.insert(r, p)
    t = ranges.Node(sorted(points))
    for _ in range(10):
        x1, x2 = sorted((random.randint(0, top), random.randint(0, top)))
        y1, y2 = sorted((random.randint(0, top), random.randint(0, top)))
        window = (x1, y1, x2, y2)
        right = sorted((x, y) for x, y in points if x1 <= x <= x2 and y1 <= y <= y2)
        assert sorted(quad.find(q, *window)) == sorted(ranges.find(t, *window)) == sorted(boxes.find(r, window)) == right

    side, step = random.choice([1, 2, 4, 8]), random.choice([1, 2])
    rough = [[random.choice("#.") for _ in range(8)] for _ in range(8)]
    picture = ["".join(rough[y // step][x // step] for x in range(side)) for y in range(side)]
    tree = region.build(picture)
    assert all(region.pixel(tree, side, y, x) == picture[y][x] for y in range(side) for x in range(side))

    dims = random.randint(1, 6)
    vectors = [tuple(random.randint(0, 3 if k < 2 else 9) for k in range(dims)) for _ in range(random.randint(1, 15))]
    wanted = tuple(random.randint(0, 9) for _ in range(dims))
    best, found = tv.nearest(tv.Node(vectors[:]), wanted)
    assert found in vectors and best == tv.distance(found, wanted) == min(tv.distance(v, wanted) for v in vectors)

print("ranges ok")
