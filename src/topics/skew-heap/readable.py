class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def merge(a, b):
    """Join two heaps and return the root of the result."""
    if a is None or b is None:
        return a or b
    if b.key < a.key:
        a, b = b, a                      # the smaller root stays on top
    a.right = merge(a.right, b)
    a.left, a.right = a.right, a.left    # always, without any check
    return a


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
