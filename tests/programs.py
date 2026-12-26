"""Runs the Python programs shown on the site against separate, simpler methods."""
import importlib.util, io, itertools, math, random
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


class Tagged(int):
    """A whole number that remembers its first place in the list."""


# The other sorts. Those marked stable promise to keep equal numbers in their first order.
SORTS = {
    "bubble-sort": ("bubble_sort", True), "cocktail-sort": ("cocktail_sort", True), "selection-sort": ("selection_sort", False),
    "insertion-sort": ("insertion_sort", True), "shell-sort": ("shell_sort", False), "quick-sort-hoare-partition": ("quick_sort", False),
    "randomized-quick-sort": ("quick_sort", False), "three-way-quick-sort": ("quick_sort", False), "heap-sort": ("heap_sort", False),
    "counting-sort": ("counting_sort", True), "radix-sort": ("radix_sort", True), "bucket-sort": ("bucket_sort", True),
    "tree-sort": ("tree_sort", True), "timsort": ("tim_sort", True), "introsort": ("intro_sort", False),
}
long = [[random.randint(0, 9999) for _ in range(n)] for n in (300, 800, 1500)]
long += [sorted(long[1]), sorted(long[1], reverse=True), [v for k in range(12) for v in sorted(random.choices(range(500), k=random.randint(1, 120)), reverse=k % 3 == 0)]]
for topic, (name, stable) in SORTS.items():
    for version in ("readable", "optimized"):
        if not (TOPICS / topic / f"{version}.py").exists():
            continue
        module = load(topic, version)

        def run(a):
            a = a[:]
            result = getattr(module, name)(a, 0, len(a) - 1) if name == "quick_sort" else getattr(module, name)(a)
            return a if result is None else result

        for a in lists:
            a = [abs(v) for v in a] if topic == "radix-sort" else a
            assert run(a) == sorted(a), (topic, version, a)
        # The tree of a sorted list is a chain, too deep for Python's recursion.
        for a in long[:3] if topic == "tree-sort" else long:
            assert run(a) == sorted(a), (topic, version, len(a))
        # The short counting sort writes plain values back, so it cannot keep equal records apart.
        if stable and (topic, version) != ("counting-sort", "optimized"):
            tagged = [Tagged(random.randint(0, 30)) for _ in range(200)]
            for i, v in enumerate(tagged):
                v.at = i
            assert [v.at for v in run(tagged)] == [v.at for v in sorted(tagged)], (topic, version)

for version in ("readable", "optimized"):
    external = load("external-merge-sort", version)
    for a in lists[:120] + long:
        for memory in (3, 4, 10):
            source, target = io.StringIO("".join(f"{v}\n" for v in a)), io.StringIO()
            external.external_sort(source, target, memory)
            assert [int(v) for v in target.getvalue().split()] == sorted(a), (version, memory, a)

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
