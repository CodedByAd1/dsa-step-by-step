class Node:
    def __init__(self, key):
        self.key = key
        self.parent = None
        self.children = []       # children[d] has degree d


def link(a, b):
    """Make one tree of degree d + 1 from two trees of degree d."""
    if b.key < a.key:
        a, b = b, a
    a.children.append(b)
    b.parent = a
    return a


def merge(a, b):
    """Add two rows of trees like two binary numbers. row[d] is the tree of degree d, or None."""
    result = []
    carry = None
    for d in range(max(len(a), len(b)) + 1):
        same = [row[d] for row in (a, b) if d < len(row) and row[d]]
        if carry:
            same.append(carry)
        carry = link(same.pop(), same.pop()) if len(same) >= 2 else None
        result.append(same[0] if same else None)
    while result and result[-1] is None:
        result.pop()
    return result


class BinomialHeap:
    def __init__(self):
        self.trees = []

    def insert(self, key):
        self.trees = merge(self.trees, [Node(key)])

    def smallest(self):
        return self._smallest_root().key

    def remove_smallest(self):
        root = self._smallest_root()
        self.trees[len(root.children)] = None
        for child in root.children:
            child.parent = None
        self.trees = merge(self.trees, root.children)
        return root.key

    def merge_with(self, other):
        """Take over all keys of another heap."""
        self.trees = merge(self.trees, other.trees)
        other.trees = []

    def lower_key(self, key, new_key):
        """Replace a key by a smaller one. Searching for it is the slow part, O(n)."""
        node = self._find(key, self.trees)
        if node is None or new_key > key:
            raise ValueError("no such key, or the new key is larger")
        node.key = new_key
        while node.parent and node.key < node.parent.key:
            node.key, node.parent.key = node.parent.key, node.key
            node = node.parent

    def _smallest_root(self):
        return min((tree for tree in self.trees if tree), key=lambda root: root.key)

    def _find(self, key, nodes):
        for node in nodes:
            if node:
                found = node if node.key == key else self._find(key, node.children)
                if found:
                    return found
        return None


if __name__ == "__main__":
    heap = BinomialHeap()
    for key in [24, 10, 37, 19, 6]:
        heap.insert(key)
    heap.lower_key(37, 3)
    print([heap.remove_smallest() for _ in range(5)])   # [3, 6, 10, 19, 24]
