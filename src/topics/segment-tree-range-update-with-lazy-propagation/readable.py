class LazySegmentTree:
    """Adds a number to a whole range, and finds the sum of a range. Places count from 0."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.sum = [0] * (4 * self.n)
        self.waiting = [0] * (4 * self.n)       # what the halves of a box still have to get
        self._build(numbers, 1, 0, self.n - 1)

    def _build(self, numbers, box, lo, hi):
        if lo == hi:
            self.sum[box] = numbers[lo]
            return
        mid = (lo + hi) // 2
        self._build(numbers, 2 * box, lo, mid)
        self._build(numbers, 2 * box + 1, mid + 1, hi)
        self.sum[box] = self.sum[2 * box] + self.sum[2 * box + 1]

    def _give(self, box, lo, hi, more):
        """Every place of this box grows by `more`. The halves will hear about it later."""
        self.sum[box] += more * (hi - lo + 1)
        self.waiting[box] += more

    def _push(self, box, lo, hi):
        """Hand the note of this box down to its halves."""
        mid = (lo + hi) // 2
        self._give(2 * box, lo, mid, self.waiting[box])
        self._give(2 * box + 1, mid + 1, hi, self.waiting[box])
        self.waiting[box] = 0

    def add(self, first, last, more):
        self._add(1, 0, self.n - 1, first, last, more)

    def _add(self, box, lo, hi, first, last, more):
        if hi < first or last < lo:
            return
        if first <= lo and hi <= last:
            self._give(box, lo, hi, more)
            return
        self._push(box, lo, hi)
        mid = (lo + hi) // 2
        self._add(2 * box, lo, mid, first, last, more)
        self._add(2 * box + 1, mid + 1, hi, first, last, more)
        self.sum[box] = self.sum[2 * box] + self.sum[2 * box + 1]

    def query(self, first, last):
        return self._query(1, 0, self.n - 1, first, last)

    def _query(self, box, lo, hi, first, last):
        if hi < first or last < lo:
            return 0
        if first <= lo and hi <= last:
            return self.sum[box]
        self._push(box, lo, hi)
        mid = (lo + hi) // 2
        return self._query(2 * box, lo, mid, first, last) + self._query(2 * box + 1, mid + 1, hi, first, last)


if __name__ == "__main__":
    tree = LazySegmentTree([5, 8, 6, 3, 2, 7, 2, 6])
    tree.add(0, 5, 3)
    print(tree.query(2, 2), tree.query(0, 7))   # 9 57
