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

# The four linked lists, against a plain list. Every link is checked after every operation.
LISTS = {
    "singly-linked-list": "SinglyLinkedList", "doubly-linked-list": "DoublyLinkedList",
    "circular-linked-list": "CircularLinkedList", "circular-doubly-linked-list": "CircularDoublyLinkedList",
}


def raises(error, work, *args):
    try:
        work(*args)
    except error:
        return True
    return False


for topic, name in LISTS.items():
    for version in ("readable", "optimized"):
        if not (TOPICS / topic / f"{version}.py").exists():
            continue
        make = getattr(load(topic, version), name)
        for _ in range(150):
            numbers, plain = make(), []
            for _ in range(60):
                key, op = random.randint(1, 12), random.randrange(8)
                if op < 2:
                    numbers.insert_last(key); plain.append(key)
                elif op == 2:
                    numbers.insert_first(key); plain.insert(0, key)
                elif op == 3:
                    place = random.randint(0, len(plain) + 2)
                    if place > len(plain):
                        assert raises(IndexError, numbers.insert_at, key, place)
                    else:
                        numbers.insert_at(key, place); plain.insert(place, key)
                elif op == 4:
                    numbers.delete_first(); plain[:1] = []
                elif op == 5:
                    numbers.delete_last(); plain[-1:] = []
                elif op == 6:
                    numbers.delete(key)
                    if key in plain:
                        plain.remove(key)
                assert numbers.keys() == plain, (topic, version)
                assert numbers.search(key) == (plain.index(key) if key in plain else -1)
                if "doubly" in topic and plain:
                    last = numbers.ends.prev if version == "optimized" else numbers.head.prev if "circular" in topic else numbers.tail
                    back = [last.key]
                    while len(back) < len(plain):
                        last = last.prev
                        back.append(last.key)
                    assert back == plain[::-1], (topic, version)

memory = load("overflow-underflow-and-the-free-list", "readable")
for size in (0, 1, 6):
    cells, plain = memory.ListInMemory(size), []
    for _ in range(800):
        key, op = random.randint(1, 9), random.randrange(4)
        if op < 2:
            assert raises(OverflowError, cells.insert_first, key) == (len(plain) == size)
            if len(plain) < size:
                plain.insert(0, key)
        elif op == 2:
            assert raises(IndexError, cells.delete_first) if not plain else cells.delete_first() == plain.pop(0)
        else:
            assert cells.delete(key) == (key in plain)
            if key in plain:
                plain.remove(key)
        assert cells.keys() == plain

rev, two, poly = load("reversing-a-linked-list", "readable"), load("merging-two-sorted-lists", "readable"), load("polynomial-addition-with-linked-lists", "readable")
for _ in range(300):
    a, b = (sorted(random.choices(range(20), k=random.randint(0, 9))) for _ in range(2))
    assert rev.to_keys(rev.reverse(rev.from_keys(a))) == a[::-1]
    assert two.to_keys(two.merge(two.from_keys(a), two.from_keys(b))) == sorted(a + b)
    # 1 == 1.0, but they look different, which shows that equal keys keep their order.
    kept = two.to_keys(two.merge(two.from_keys(a), two.from_keys([float(v) for v in b])))
    assert [type(v) for v in kept] == [type(v) for v in sorted(a + [float(v) for v in b])]
    p, q = ([(random.choice([-3, -2, -1, 1, 2, 3]), e) for e in range(9, -1, -1) if random.random() < 0.5] for _ in range(2))
    total = [(sum(c for c, k in p + q if k == e), e) for e in range(9, -1, -1)]
    assert poly.to_pairs(poly.add(poly.from_pairs(p), poly.from_pairs(q))) == [t for t in total if t[0]]

for version in ("readable", "optimized"):
    cycle = load("cycle-detection-tortoise-and-hare", version)
    assert cycle.find_loop(None) is None
    for n in range(1, 40):
        assert cycle.find_loop(cycle.make_list(range(n))) is None
        for back in range(n):
            assert cycle.find_loop(cycle.make_list(range(n), back)).key == back

# Stacks and queues, against a plain list.
MAKE = {
    "stack-using-an-array": lambda m: m.Stack(6), "stack-using-a-linked-list": lambda m: m.Stack(),
    "queue-using-an-array": lambda m: m.Queue(400), "queue-using-a-linked-list": lambda m: m.Queue(),
    "circular-queue": lambda m: m.CircularQueue(6), "queue-using-two-stacks": lambda m: m.Queue(),
}
for topic, make in MAKE.items():
    module, stack = load(topic, "readable"), topic.startswith("stack")
    add, take = ("push", "pop") if stack else ("enqueue", "dequeue")
    for _ in range(60):
        it, plain = make(module), []
        for _ in range(300):
            if random.random() < 0.55:
                key = random.randint(1, 99)
                if raises(OverflowError, getattr(it, add), key):
                    assert len(plain) == 6
                else:
                    plain.append(key)
            elif plain:
                assert it.peek() == plain[-1 if stack else 0]
                assert getattr(it, take)() == plain.pop(-1 if stack else 0)
            else:
                assert raises(IndexError, getattr(it, take)) and raises(IndexError, it.peek)
            assert it.is_empty() == (not plain) and (len(plain) <= 6 or topic not in ("stack-using-an-array", "circular-queue"))
narrow = load("queue-using-an-array", "readable").Queue(2)
narrow.enqueue(1); narrow.enqueue(2); narrow.dequeue()
assert raises(OverflowError, narrow.enqueue, 3)        # a place is lost for good

ends = load("deque", "readable")
for _ in range(100):
    it, plain = ends.Deque(5), []
    for _ in range(200):
        key, op = random.randint(1, 99), random.randrange(4)
        if op < 2:
            assert raises(OverflowError, it.add_rear if op else it.add_front, key) == (len(plain) == 5)
            if len(plain) < 5:
                plain.insert(len(plain) if op else 0, key)
        else:
            take = it.remove_rear if op == 2 else it.remove_front
            assert take() == plain.pop(-1 if op == 2 else 0) if plain else raises(IndexError, take)
        assert it.is_empty() == (not plain)

for version in ("readable", "optimized"):
    urgent = load("priority-queue", version)
    for _ in range(100):
        it, plain = urgent.PriorityQueue(), []
        for job in range(120):
            if random.random() < 0.6:
                priority = random.randint(1, 5)
                it.insert(job, priority)
                plain.append((priority, job)); plain.sort()
            elif plain:
                assert it.peek() == plain[0][1] and it.remove() == plain.pop(0)[1]
            else:
                assert raises(IndexError, it.remove) and it.is_empty()

# Expressions. Python itself works out the infix form.
balanced = load("balanced-brackets", "readable")
for _ in range(3000):
    text = "".join(random.choices("()()[]{}a", k=random.randint(0, 9)))
    left, was = text.replace("a", ""), None
    while left != was:
        left, was = left.replace("()", "").replace("[]", "").replace("{}", ""), left
    assert balanced.is_balanced(text) == (left == ""), text

to_postfix, to_prefix = load("infix-to-postfix", "readable").to_postfix, load("infix-to-prefix", "readable").to_prefix
evaluate = load("evaluating-a-postfix-expression", "readable").evaluate


def expression(n):
    if n == 1:
        return str(random.randint(1, 5))
    k = random.randint(1, n - 1)
    text = f"{expression(k)} {random.choice('+-*/')} {expression(n - k)}"
    return f"({text})" if random.random() < 0.4 else text


def value_of(work):
    try:
        return work()
    except ZeroDivisionError:
        return None


for _ in range(2000):
    text = expression(random.randint(1, 8))
    want = value_of(lambda: eval(text))
    assert want == value_of(lambda: evaluate(to_postfix(text))), text
    # Read backwards, a prefix form is a postfix form in which the two values have changed places.
    stack = []
    for c in reversed(to_prefix(text).split()):
        stack.append(c if c.isdigit() else f"({stack.pop()} {c} {stack.pop()})")
    assert want == value_of(lambda: eval(stack[0])), text
assert to_postfix("A ^ B ^ C") == "A B C ^ ^" and to_prefix("A ^ B ^ C") == "^ A ^ B C"
assert to_postfix("A * B ^ C + D") == "A B C ^ * D +" and to_prefix("A * B ^ C + D") == "+ * A ^ B C D"
assert evaluate("2 3 2 ^ ^") == 512 and evaluate("20 4 /") == 5
print("python ok")
