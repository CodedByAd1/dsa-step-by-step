class Node:
    def __init__(self, key):
        self.key = key
        self.parent = None
        self.children = []


def link(a, b):
    """The larger root becomes a child of the smaller one."""
    if a is None or b is None:
        return a or b
    if b.key < a.key:
        a, b = b, a
    a.children.append(b)
    b.parent = a
    return a


def link_all(trees):
    """Make one tree from a row of trees, in two walks."""
    pairs = []
    for i in range(0, len(trees), 2):        # first walk: link them two by two
        second = trees[i + 1] if i + 1 < len(trees) else None
        pairs.append(link(trees[i], second))
    root = None
    for tree in reversed(pairs):             # second walk: link all pairs, from the back
        root = link(tree, root)
    return root


class PairingHeap:
    def __init__(self):
        self.root = None

    def insert(self, key):
        """Return the node, because lower_key needs it."""
        node = Node(key)
        self.root = link(self.root, node)
        return node

    def smallest(self):
        return self.root.key

    def remove_smallest(self):
        old = self.root
        for child in old.children:
            child.parent = None
        self.root = link_all(old.children)
        return old.key

    def lower_key(self, node, new_key):
        if new_key > node.key:
            raise ValueError("the new key must not be larger")
        node.key = new_key
        if node.parent:
            node.parent.children.remove(node)
            node.parent = None
            self.root = link(self.root, node)

    def merge_with(self, other):
        """Take over all keys of another heap."""
        self.root = link(self.root, other.root)
        other.root = None


if __name__ == "__main__":
    heap = PairingHeap()
    nodes = {key: heap.insert(key) for key in [4, 19, 11, 32, 25]}
    heap.lower_key(nodes[32], 2)
    print([heap.remove_smallest() for _ in range(5)])   # [2, 4, 11, 19, 25]
