class MinHeap:
    """A binary heap in a list. The children of position i are at 2i + 1 and 2i + 2."""

    def __init__(self):
        self.a = []

    def insert(self, key):
        self.a.append(key)
        self._move_up(len(self.a) - 1)

    def smallest(self):
        return self.a[0]

    def remove_smallest(self):
        a = self.a
        a[0], a[-1] = a[-1], a[0]    # the last key takes the place of the root
        answer = a.pop()
        self._move_down(0)
        return answer

    def lower_key(self, key, new_key):
        """Replace a key by a smaller one. Searching for it is the slow part, O(n)."""
        i = self.a.index(key)
        if new_key > key:
            raise ValueError("the new key must not be larger")
        self.a[i] = new_key
        self._move_up(i)

    def _move_up(self, i):
        a = self.a
        while i > 0 and a[i] < a[(i - 1) // 2]:
            parent = (i - 1) // 2
            a[i], a[parent] = a[parent], a[i]
            i = parent

    def _move_down(self, i):
        a = self.a
        while 2 * i + 1 < len(a):
            child = 2 * i + 1
            if child + 1 < len(a) and a[child + 1] < a[child]:
                child += 1           # the right child is the smaller one
            if a[i] <= a[child]:
                break
            a[i], a[child] = a[child], a[i]
            i = child


if __name__ == "__main__":
    heap = MinHeap()
    for key in [12, 25, 18, 40, 33]:
        heap.insert(key)
    heap.lower_key(40, 8)
    print([heap.remove_smallest() for _ in range(5)])   # [8, 12, 18, 25, 33]
