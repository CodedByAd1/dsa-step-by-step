class Node:
    __slots__ = ("key", "child", "next", "previous")

    def __init__(self, key):
        self.key = key
        self.child = None                    # the first child
        self.next = None                     # the next brother or sister
        self.previous = None                 # the one before it, or the parent of a first child


def link(a, b):
    """The larger root becomes the first child of the smaller one."""
    if a is None or b is None:
        return a or b
    if b.key < a.key:
        a, b = b, a
    b.next = a.child
    if b.next:
        b.next.previous = b
    b.previous = a
    a.child = b
    return a


class PairingHeap:
    """Children form a linked list, so a node is cut off in O(1), however many there are."""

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
        pairs = []
        tree = old.child
        while tree:                          # first walk: link them two by two
            second = tree.next
            rest = second.next if second else None
            tree.next = tree.previous = None
            if second:
                second.next = second.previous = None
            pairs.append(link(tree, second))
            tree = rest
        self.root = None
        while pairs:                         # second walk: link all pairs, from the back
            self.root = link(pairs.pop(), self.root)
        return old.key

    def lower_key(self, node, new_key):
        if new_key > node.key:
            raise ValueError("the new key must not be larger")
        node.key = new_key
        if node is self.root:
            return
        if node.previous.child is node:      # it is a first child, so this is its parent
            node.previous.child = node.next
        else:
            node.previous.next = node.next
        if node.next:
            node.next.previous = node.previous
        node.next = node.previous = None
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
