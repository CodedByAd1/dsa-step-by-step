class MaxHeap:
    """A binary heap in a list, with the largest key at position 0."""

    def __init__(self):
        self.a = []

    def insert(self, key):
        self.a.append(key)
        self._move_up(len(self.a) - 1)

    def largest(self):
        return self.a[0]

    def remove_largest(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]    # the last key takes the place of the root
        answer = a.pop()
        self._move_down(0)
        return answer

    def raise_key(self, key, new_key):
        """Replace a key by a larger one. Searching for it is the slow part, O(n)."""
        i = self.a.index(key)
        if new_key < key:
            raise ValueError("the new key must not be smaller")
        self.a[i] = new_key
        self._move_up(i)

    def _move_up(self, i):
        a = self.a
        while i > 0 and a[i] > a[(i - 1) // 2]:
            parent = (i - 1) // 2
            a[i], a[parent] = a[parent], a[i]
            i = parent

    def _move_down(self, i):
        a = self.a
        while 2 * i + 1 < len(a):
            child = 2 * i + 1
            if child + 1 < len(a) and a[child + 1] > a[child]:
                child += 1           # the right child is the larger one
            if a[i] >= a[child]:
                break
            a[i], a[child] = a[child], a[i]
            i = child


if __name__ == "__main__":
    heap = MaxHeap()
    for key in [40, 71, 65, 12, 52]:
        heap.insert(key)
    heap.raise_key(12, 95)
    print([heap.remove_largest() for _ in range(5)])   # [95, 71, 65, 52, 40]
