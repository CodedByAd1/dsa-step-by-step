class Node:
    __slots__ = ("key", "left", "right")

    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def merge(a, b):
    """Join two heaps in one loop, from the top down.

    The right side can be long, so a function that calls itself could run out of stack.
    Each round hangs the smaller root in the free place. Its old left side moves to the
    right, and its left side becomes the next free place.
    """
    top = last = Node(None)          # a helper, so that the first round is like all others
    while a and b:
        if b.key < a.key:
            a, b = b, a
        last.left = last = a
        rest = a.right               # still has to be merged with b
        a.right = a.left
        a = rest
    last.left = a or b
    return top.left


class SkewHeap:
    def __init__(self):
        self.root = None

    def insert(self, key):
        self.root = merge(self.root, Node(key))

    def smallest(self):
        return self.root.key

    def remove_smallest(self):
        answer = self.root.key
        self.root = merge(self.root.left, self.root.right)
        return answer

    def merge_with(self, other):
        """Take over all keys of another heap."""
        self.root = merge(self.root, other.root)
        other.root = None


if __name__ == "__main__":
    first, second = SkewHeap(), SkewHeap()
    for key in [5, 21, 14]:
        first.insert(key)
    for key in [9, 3]:
        second.insert(key)
    first.merge_with(second)
    print([first.remove_smallest() for _ in range(5)])   # [3, 5, 9, 14, 21]
