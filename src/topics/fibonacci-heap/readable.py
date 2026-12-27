class Node:
    def __init__(self, key):
        self.key = key
        self.parent = None
        self.children = set()                # a set, so that taking one out is quick
        self.marked = False                  # True once it has lost a child


def link(a, b):
    """Make one tree from two trees of the same degree."""
    if b.key < a.key:
        a, b = b, a
    a.children.add(b)
    b.parent = a
    b.marked = False
    return a


def tidy_up(trees):
    """Link trees of the same degree until all degrees are different."""
    seen = {}                                # degree -> the tree that has it
    for tree in trees:
        while len(tree.children) in seen:
            tree = link(seen.pop(len(tree.children)), tree)
        seen[len(tree.children)] = tree
    return set(seen.values())


class FibonacciHeap:
    def __init__(self):
        self.trees = set()
        self.min = None                      # the root with the smallest key

    def insert(self, key):
        """Return the node, because lower_key needs it."""
        node = Node(key)
        self.trees.add(node)
        if self.min is None or key < self.min.key:
            self.min = node
        return node

    def smallest(self):
        return self.min.key

    def remove_smallest(self):
        old = self.min
        self.trees.remove(old)
        for child in old.children:
            child.parent = None
            child.marked = False
        self.trees = tidy_up(self.trees | old.children)
        self.min = min(self.trees, key=lambda root: root.key, default=None)
        return old.key

    def lower_key(self, node, new_key):
        if new_key > node.key:
            raise ValueError("the new key must not be larger")
        node.key = new_key
        if node.parent and new_key < node.parent.key:
            self._cut(node)
        if new_key < self.min.key:
            self.min = node

    def _cut(self, node):
        """Make the node a root. A parent that loses its second child is cut off too."""
        parent = node.parent
        parent.children.remove(node)
        node.parent = None
        node.marked = False
        self.trees.add(node)
        if parent.parent:
            if parent.marked:
                self._cut(parent)
            else:
                parent.marked = True

    def merge_with(self, other):
        """Take over all keys of another heap."""
        self.trees |= other.trees
        if self.min is None or (other.min and other.min.key < self.min.key):
            self.min = other.min
        other.trees, other.min = set(), None


if __name__ == "__main__":
    heap = FibonacciHeap()
    nodes = {key: heap.insert(key) for key in [3, 10, 24, 17, 30, 26]}
    print(heap.remove_smallest())                        # 3
    heap.lower_key(nodes[26], 5)
    heap.lower_key(nodes[30], 12)
    print([heap.remove_smallest() for _ in range(5)])    # [5, 10, 12, 17, 24]
