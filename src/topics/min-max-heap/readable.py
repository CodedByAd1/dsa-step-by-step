def on_max_level(i):
    """Levels 0, 2, 4 are min levels, and levels 1, 3, 5 are max levels."""
    return (i + 1).bit_length() % 2 == 0


class MinMaxHeap:
    """A heap that gives out the smallest and the largest key."""

    def __init__(self):
        self.a = []

    def smallest(self):
        return self.a[0]

    def largest(self):
        return max(self.a[1:3], default=self.a[0])

    def insert(self, key):
        self.a.append(key)
        i = len(self.a) - 1
        parent = (i - 1) // 2
        if i > 0 and self._better(parent, i, on_max_level(i)):
            self._swap(i, parent)            # it was on the wrong kind of level
            i = parent
        self._move_up(i)

    def remove_smallest(self):
        return self._remove(0)

    def remove_largest(self):
        return self._remove(self.a.index(self.largest(), 0, 3))

    def _better(self, i, j, on_max):
        """True if a[i] belongs above a[j] on levels of this kind."""
        return self.a[i] > self.a[j] if on_max else self.a[i] < self.a[j]

    def _swap(self, i, j):
        self.a[i], self.a[j] = self.a[j], self.a[i]

    def _move_up(self, i):
        """Go up two levels at a time, so the kind of level stays the same."""
        on_max = on_max_level(i)
        while i > 2:
            grandparent = ((i - 1) // 2 - 1) // 2
            if not self._better(i, grandparent, on_max):
                break
            self._swap(i, grandparent)
            i = grandparent

    def _remove(self, i):
        self._swap(i, len(self.a) - 1)
        answer = self.a.pop()
        if i < len(self.a):
            self._move_down(i)
        return answer

    def _move_down(self, i):
        n = len(self.a)
        on_max = on_max_level(i)
        choose = max if on_max else min
        while 2 * i + 1 < n:
            children = range(2 * i + 1, min(2 * i + 3, n))
            grandchildren = range(4 * i + 3, min(4 * i + 7, n))
            best = choose([*grandchildren, *children], key=lambda j: self.a[j])
            if not self._better(best, i, on_max):
                break
            self._swap(i, best)
            if best in children:
                break
            parent = (best - 1) // 2
            if self._better(parent, best, on_max):
                self._swap(best, parent)     # the parent is on the other kind of level
            i = best


if __name__ == "__main__":
    heap = MinMaxHeap()
    for key in [8, 71, 65, 24, 31, 19]:
        heap.insert(key)
    print(heap.remove_smallest(), heap.remove_largest(), heap.smallest(), heap.largest())   # 8 71 19 65
