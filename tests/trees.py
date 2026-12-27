"""Runs the Python programs for trees against separate, simpler methods."""
import math, random
from helpers import expression, load, value_of

random.seed(7)

# Basic binary trees. "plain" is a tree as nested lists (key, left, right), or None.
def grow(names):
    if not names:
        return None
    k = random.randint(0, len(names) - 1)
    return names[k], grow(names[:k]), grow(names[k + 1:])


def link(node_class, plain):
    return plain and node_class(plain[0], link(node_class, plain[1]), link(node_class, plain[2]))


def pre(p): return [p[0]] + pre(p[1]) + pre(p[2]) if p else []
def mid(p): return mid(p[1]) + [p[0]] + mid(p[2]) if p else []
def post(p): return post(p[1]) + post(p[2]) + [p[0]] if p else []
def places(p, i=0): return {i: p[0], **places(p[1], 2 * i + 1), **places(p[2], 2 * i + 2)} if p else {}


terms, stored = load("binary-tree-terms-and-types-full-complete-extended", "readable"), load("binary-tree-array-and-linked-representation", "readable")
threads = load("threaded-binary-tree", "readable")
both = [(load("traversals-preorder-inorder-postorder-level-order", version), load("building-a-tree-from-its-traversals", version)) for version in ("readable", "optimized")]
for t in range(600):
    names = random.sample("ABCDEFGHIJKLMNOPQRSTUVWXYZ", random.randint(0, 9))
    plain = grow(names)
    at = places(plain)
    if t % 4 == 0:                               # a random tree is rarely complete, so build one
        def fill(i): return (names[i], fill(2 * i + 1), fill(2 * i + 2)) if i < len(names) else None
        plain = fill(0)
        at = places(plain)
    root = link(terms.Node, plain)
    kids = [(2 * i + 1 in at) + (2 * i + 2 in at) for i in at]
    assert terms.count(root) == len(at) and terms.leaves(root) == kids.count(0) and terms.is_full(root) == (1 not in kids)
    assert terms.height(root) == max(((i + 1).bit_length() - 1 for i in at), default=-1)
    assert terms.is_complete(root) == (sorted(at) == list(range(len(at)))) and terms.extended_squares(root) == len(at) + 1
    array = stored.to_array(link(stored.Node, plain))
    assert array == [at.get(i) for i in range(max(at, default=-1) + 1)] == stored.to_array(stored.to_nodes(array))
    assert all(stored.parent(array, i) == (at[(i - 1) // 2] if i else None) for i in at)
    for walks, building in both:
        root = link(walks.Node, plain)
        assert (walks.preorder(root), walks.inorder(root), walks.postorder(root), walks.level_order(root)) == (pre(plain), mid(plain), post(plain), [at[i] for i in sorted(at)])
        a, b, c = ("".join(f(plain)) for f in (pre, mid, post))
        one, two = building.from_preorder(a, b), building.from_postorder(c, b)
        assert building.preorder(one) == building.preorder(two) == a and building.postorder(one) == building.postorder(two) == c
    root = link(threads.Node, plain)
    threads.add_threads(root)
    assert threads.inorder(root) == mid(plain)

trees, to_postfix = load("expression-tree", "readable"), load("infix-to-postfix", "readable").to_postfix
for _ in range(1000):
    text = expression(random.randint(1, 8))
    tree = trees.build_tree(to_postfix(text))
    want = value_of(lambda: eval(text))
    assert value_of(lambda: trees.value(tree)) == want == value_of(lambda: eval(trees.infix(tree))), text

ancestor, jumps = load("lowest-common-ancestor", "readable"), load("lowest-common-ancestor", "optimized")
for _ in range(300):
    n = random.randint(1, 40)
    parent = [-1] + [random.randrange(v) if random.random() < 0.5 else v - 1 for v in range(1, n)]
    nodes = []
    for v in range(n):
        nodes.append(ancestor.Node(v, nodes[parent[v]] if v else None))
    fast = jumps.Ancestors(parent)

    def above(v): return [v] + (above(parent[v]) if v else [])
    for _ in range(20):
        a, b = random.randrange(n), random.randrange(n)
        want = next(v for v in above(a) if v in above(b))
        assert ancestor.lca(nodes[a], nodes[b]).name == want == fast.lca(a, b)


# Search trees. Each keeps its own rule, and all must behave like a sorted set.
def binary_rule(node, low=-math.inf, high=math.inf):
    """Checks the order and returns the number of nodes and the height."""
    if node is None:
        return 0, 0
    assert low < node.key < high
    (a, h), (b, k) = binary_rule(node.left, low, node.key), binary_rule(node.right, node.key, high)
    return a + b + 1, 1 + max(h, k)


def parents_rule(node):
    for kid in (node.left, node.right) if node else ():
        assert kid is None or kid.parent is node
        parents_rule(kid)


def red_black_rule(tree):
    def black(node):
        if node is None:
            return 0
        kids = [k for k in (node.left, node.right) if k]
        assert not (node.red and any(k.red for k in kids))
        a, b = black(node.left), black(node.right)
        assert a == b
        return a + (not node.red)
    assert tree.root is None or not tree.root.red and tree.root.parent is None
    parents_rule(tree.root)
    black(tree.root)


def treap_rule(tree):
    def visit(node):
        for kid in (node.left, node.right) if node else ():
            assert kid is None or kid.priority <= node.priority
            visit(kid)
    visit(tree.root)


def scapegoat_rule(tree):
    n, height = binary_rule(tree.root)
    assert n == tree.size and height - 1 <= math.log(max(1, tree.largest), 1.5) + 1e-9 and 3 * n >= 2 * tree.largest


def key_rule(most, least, upper=None, copies=False, level=True):
    def rule(tree):
        depths, leaves = set(), []

        def visit(node, low, high, depth):
            if node is None:
                return
            kids = getattr(node, "kids", None) if level else node.links
            assert node.keys == sorted(set(node.keys)) and all(low <= k <= high if copies else low < k < high for k in node.keys)
            assert len(node.keys) <= most and (node is tree.root or len(node.keys) >= (upper if copies and kids else least))
            assert not kids or len(kids) == len(node.keys) + 1
            if level and not kids:
                depths.add(depth)
                leaves.append(node)
            for kid, a, b in zip(kids, [low] + node.keys, node.keys + [high]):
                visit(kid, a, b, depth + 1)
        visit(tree.root, -math.inf, math.inf, 0)
        assert len(depths) < 2
        if copies:
            assert all(a.next is b for a, b in zip(leaves, leaves[1:] + [None]))
    return rule


class Functions:
    """Gives the treap, which is written as functions, the same shape as the others."""
    def __init__(self, module): self.module, self.root = module, None
    def insert(self, key): self.root = self.module.insert(self.root, key)
    def delete(self, key): self.root = self.module.delete(self.root, key)
    def search(self, key): return self.module.search(self.root, key)
    def keys(self): return self.module.keys(self.root)


KEEP = {
    "binary-search-tree": ("BinarySearchTree", lambda tree: binary_rule(tree.root)), "red-black-tree": ("RedBlackTree", red_black_rule),
    "splay-tree": ("SplayTree", lambda tree: parents_rule(tree.root)), "treap": (None, treap_rule), "scapegoat-tree": ("ScapegoatTree", scapegoat_rule),
    "multi-way-search-tree": ("MultiWayTree", key_rule(3, 1, level=False)), "2-3-4-tree": ("Tree234", key_rule(3, 1)),
    **{("b-tree", d): ("BTree", key_rule(d - 1, (d + 1) // 2 - 1)) for d in (3, 4, 5, 6)},
    **{("b-plus-tree", d): ("BPlusTree", key_rule(d - 1, d // 2, (d + 1) // 2 - 1, copies=True)) for d in (3, 4, 5, 6)}, "skip-list": ("SkipList", lambda tree: None),
}
for topic, (name, rule) in KEEP.items():
    topic, degree = topic if type(topic) is tuple else (topic, None)
    module = load(topic, "readable", **({"DEGREE": degree} if degree else {}))
    for t in range(40):
        tree, plain = getattr(module, name)() if name else Functions(module), set()
        top = random.choice([8, 30, 200])
        for k in range(250):
            key = random.randint(1, top)
            if random.random() < (0.75 if k < 120 else 0.35):
                tree.insert(key); plain.add(key)
            else:
                tree.delete(key); plain.discard(key)
            rule(tree)
            if topic != "b-plus-tree":
                assert (module.keys(tree.root) if topic == "scapegoat-tree" else tree.keys()) == sorted(plain), topic
            else:
                assert tree.keys_from(key) == sorted(k for k in plain if k >= key)
            probe = random.randint(1, top)
            found = tree.search(probe)
            assert (found not in (None, False)) == (probe in plain) and (topic != "splay-tree" or probe not in plain or tree.root is found), topic
    # Sorted keys are the worst case. Every kept tree stays low.
    tree = getattr(module, name)() if name else Functions(module)
    for key in range(900):
        tree.insert(key)
    if topic in ("red-black-tree", "treap", "scapegoat-tree"):
        assert binary_rule(tree.root)[1] < (45 if topic == "treap" else 21), topic

# Words. All three trees must behave like a plain set of words.
for topic, name in {"trie": "Trie", "compressed-trie-radix-tree": "RadixTree", "ternary-search-tree": "TernarySearchTree"}.items():
    module = load(topic, "readable")
    for t in range(60):
        tree, plain = getattr(module, name)(), set()
        for k in range(150):
            word = "".join(random.choices("abc", k=random.randint(1, 5)))
            op = random.random()
            if op < 0.5:
                tree.insert(word); plain.add(word)
            elif op < 0.85:
                gone = word if t % 2 or not plain else random.choice(sorted(plain))
                tree.delete(gone); plain.discard(gone)
            assert tree.search(word) == (word in plain) and tree.starts_with(word[:2]) == sorted(w for w in plain if w.startswith(word[:2])), topic

        if topic == "trie":
            def visit(node):
                assert node is tree.root or node.is_word or node.children
                for kid in node.children.values(): visit(kid)
            visit(tree.root)
        elif topic == "compressed-trie-radix-tree":
            def visit(node):
                assert node is tree.root or node.is_word or len(node.children) > 1
                for letter, kid in node.children.items():
                    assert kid.label[0] == letter
                    visit(kid)
            visit(tree.root)
        else:
            def visit(node):
                if node:
                    assert node.is_word or node.mid
                    visit(node.left); visit(node.mid); visit(node.right)
            visit(tree.root)

for version in ("readable", "optimized"):
    module = load("disjoint-sets-union-find", version)
    for _ in range(200):
        n = random.randint(1, 20)
        sets, plain = module.DisjointSets(n), {i: {i} for i in range(n)}
        for _ in range(30):
            x, y = random.randrange(n), random.randrange(n)
            assert sets.union(x, y) == (plain[x] is not plain[y])
            if plain[x] is not plain[y]:
                joined = plain[x] | plain[y]
                for i in joined: plain[i] = joined
            assert all((sets.find(i) == sets.find(x)) == (plain[i] is plain[x]) for i in range(n))
print("trees ok")
