"""Runs the Python programs for heaps on random operations, and checks them against a plain sorted list."""
import random
from bisect import insort
from helpers import load

random.seed(13)


def play(make, ops=300, top=99, largest=False, two_ends=False, handles=False, lower=True):
    """`handles` means that insert returns what lower_key needs."""
    heap, keys, nodes = make(), [], []
    for _ in range(ops):
        chance = random.random()
        if not keys or chance < 0.45:
            key = random.randint(-top, top)
            node = heap.insert(key)
            insort(keys, key)
            nodes.append((key, node))
        elif chance < 0.75 or not lower:
            assert (heap.largest() if largest else heap.smallest()) == (keys[-1] if largest else keys[0])
            if two_ends:
                assert heap.largest() == keys[-1]
            if two_ends and random.random() < 0.5:
                assert heap.remove_largest() == keys.pop()
            elif largest:
                assert heap.remove_largest() == keys.pop()
            else:
                key = heap.remove_smallest()
                assert key == keys.pop(0)
                # Of equal keys, the heap may have given out any one.
                if handles:
                    gone = [p for p in nodes if p[0] == key]
                    if len(gone) > 1:
                        return
                    nodes.remove(gone[0])
        elif largest:
            key = random.choice(keys)
            keys.remove(key)
            insort(keys, key + 7)
            heap.raise_key(key, key + 7)
        else:
            key, node = random.choice(nodes) if handles else (random.choice(keys), None)
            new = key - random.randint(0, top)
            heap.lower_key(node if handles else key, new)
            keys.remove(key)
            insort(keys, new)
            if handles:
                nodes[nodes.index((key, node))] = new, node


plain = [load("min-heap", v).MinHeap for v in ("readable", "optimized")] + [load("binomial-heap", "readable").BinomialHeap]
plain += [lambda d=d: load("d-ary-heap", "readable").DAryHeap(d) for d in (2, 3, 4, 7)]
for _ in range(60):
    for make in plain:
        play(make, top=random.choice((4, 99)))
    play(load("max-heap", "readable").MaxHeap, largest=True)
    for make in (load("min-max-heap", "readable").MinMaxHeap, load("deap", "readable").Deap):
        play(make, top=random.choice((4, 99)), two_ends=True, lower=False)

merging = [load("leftist-heap", "readable").LeftistHeap, load("skew-heap", "readable").SkewHeap, load("skew-heap", "optimized").SkewHeap,
           load("binomial-heap", "readable").BinomialHeap, load("lazy-binomial-heap", "readable").LazyBinomialHeap, load("fibonacci-heap", "readable").FibonacciHeap,
           load("pairing-heap", "readable").PairingHeap, load("pairing-heap", "optimized").PairingHeap]
for make in merging:
    for t in range(150):
        play(make, lower=False)
        first, second = make(), make()
        keys = [random.randint(0, 30) for _ in range(random.randint(0, 40))]
        cut = random.randint(0, len(keys))
        for k in keys[:cut]: first.insert(k)
        for k in keys[cut:]: second.insert(k)
        first.merge_with(second)
        assert [first.remove_smallest() for _ in keys] == sorted(keys), make
for make in merging[5:]:
    for _ in range(300):
        play(make, top=10 ** 6, handles=True)

builds = [load("building-a-heap-in-linear-time", v).build_heap for v in ("readable", "optimized")]
both = load("heap-and-search-tree-compared", "readable")
for _ in range(500):
    a = [random.randint(0, random.choice((5, 99))) for _ in range(random.randint(0, 50))]
    for build in builds:
        b = a[:]
        build(b)
        assert sorted(b) == sorted(a) and all(b[(i - 1) // 2] >= b[i] for i in range(1, len(b))), a
    heap, tree = both.Heap(), both.SearchTree()
    for k in a:
        heap.insert(k)
        tree.insert(k)
    for k in range(0, 99, 9):
        assert heap.search(k)[0] == tree.search(k)[0] == (k in a)
    assert [heap.remove_smallest() for _ in a] == [tree.remove_smallest() for _ in a] == sorted(a)

# The loop of the optimized skew heap needs no stack, however long the right side is.
long = merging[2]()
for k in range(50000): long.insert(k)
assert [long.remove_smallest() for _ in range(50000)] == list(range(50000))
print("heaps ok")
