"""Runs the Python programs shown on the site against separate, simpler methods."""
import importlib.util, itertools, math, random
from pathlib import Path

TOPICS = Path(__file__).parent.parent / "src" / "topics"


def load(topic, version):
    path = TOPICS / topic / f"{version}.py"
    spec = importlib.util.spec_from_file_location(f"{topic}_{version}", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


random.seed(7)
lists = [[]] + [[random.randint(-50, 50) for _ in range(random.randint(1, 90))] for _ in range(500)]
lists += [list(range(80)), list(range(80, 0, -1)), [5] * 80]

for version in ("readable", "optimized"):
    quick, merge = load("quick-sort-lomuto-partition", version), load("merge-sort", version)
    for a in lists:
        b, c = a[:], a[:]
        quick.quick_sort(b, 0, len(b) - 1)
        merge.merge_sort(c, 0, len(c) - 1) if version == "readable" else merge.merge_sort(c)
        assert b == sorted(a) and c == sorted(a), (version, a)
    # Merge sort promises to keep equal numbers in their first order. 1 == 1.0 == True shows it.
    tied = [random.choice([1, 1.0, True, 2, 2.0]) for _ in range(60)]
    kept = tied[:]
    merge.merge_sort(kept, 0, 59) if version == "readable" else merge.merge_sort(kept)
    assert [type(v) for v in kept] == [type(v) for v in sorted(tied)]

avl = load("avl-tree", "readable")


def check(node, low=-math.inf, high=math.inf):
    if node is None:
        return 0
    assert low < node.key < high
    left, right = check(node.left, low, node.key), check(node.right, node.key, high)
    assert abs(left - right) < 2 and node.height == 1 + max(left, right)
    return node.height


for _ in range(60):
    root, keys = None, set()
    for _ in range(150):
        key = random.randint(1, 60)
        if random.random() < 0.6:
            root = avl.insert(root, key); keys.add(key)
        else:
            root = avl.delete(root, key); keys.discard(key)
        check(root)
    assert all((avl.search(root, k) is not None) == (k in keys) for k in range(62))

dijkstra = load("dijkstra-heap-version", "readable")
for _ in range(300):
    n = random.randint(1, 12)
    edges = [(random.randrange(n), random.randrange(n), random.randint(0, 20)) for _ in range(random.randint(0, 30))]
    graph = {u: [(v, w) for a, v, w in edges if a == u] for u in range(n)}
    want = [0] + [math.inf] * (n - 1)
    for _ in range(n):
        for a, b, w in edges:
            want[b] = min(want[b], want[a] + w)
    distance, previous = dijkstra.dijkstra(graph, 0)
    assert [distance[u] for u in range(n)] == want
    for u in range(n):
        if want[u] < math.inf:
            path = dijkstra.path_to(previous, u)
            assert path[0] == 0 and path[-1] == u
            assert sum(min(w for a, b, w in edges if (a, b) == step) for step in itertools.pairwise(path)) == want[u]

lcs, short = load("longest-common-subsequence", "readable"), load("longest-common-subsequence", "optimized")


def inside(s, word):
    letters = iter(word)
    return all(c in letters for c in s)


for _ in range(300):
    x, y = ("".join(random.choices("ABC", k=random.randint(0, 9))) for _ in range(2))
    best = max(len(s) for r in range(len(x) + 1) for s in itertools.combinations(x, r) if inside(s, y))
    answer = lcs.lcs(x, y)
    assert len(answer) == best == short.lcs_length(x, y) and inside(answer, x) and inside(answer, y)

kd = load("k-d-tree", "readable")
for t in range(400):
    dims = 2 + t % 2
    pts = [tuple(random.randint(0, 12) for _ in range(dims)) for _ in range(random.randint(1, 40))]
    target = tuple(random.randint(0, 12) for _ in range(dims))
    assert math.dist(kd.nearest(kd.build(pts), target), target) == min(math.dist(p, target) for p in pts)
assert kd.nearest(kd.build([]), (1, 2)) is None
print("python ok")
