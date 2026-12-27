class DAryHeap:
    """A min heap whose nodes have d children. Those of position i start at d * i + 1."""

    def __init__(self, d=4):
        self.d = d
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
        while i > 0 and a[i] < a[(i - 1) // self.d]:
            parent = (i - 1) // self.d
            a[i], a[parent] = a[parent], a[i]
            i = parent

    def _move_down(self, i):
        a, d = self.a, self.d
        while d * i + 1 < len(a):
            children = range(d * i + 1, min(d * i + d + 1, len(a)))
            child = min(children, key=lambda c: a[c])
            if a[i] <= a[child]:
                break
            a[i], a[child] = a[child], a[i]
            i = child


if __name__ == "__main__":
    heap = DAryHeap(4)
    for key in [15, 22, 11, 30, 41, 26, 7]:
        heap.insert(key)
    print([heap.remove_smallest() for _ in range(7)])   # [7, 11, 15, 22, 26, 30, 41]
