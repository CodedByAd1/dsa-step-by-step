class LazySegmentTree:
    """Adds a number to a whole range, and finds the sum of a range. Places count from 0."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.sum = [0] * (4 * self.n)
        self.waiting = [0] * (4 * self.n)       # what the halves of a node still have to get
        self._build(numbers, 1, 0, self.n - 1)

    def _build(self, numbers, node, lo, hi):
        if lo == hi:
            self.sum[node] = numbers[lo]
            return
        mid = (lo + hi) // 2
        self._build(numbers, 2 * node, lo, mid)
        self._build(numbers, 2 * node + 1, mid + 1, hi)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]

    def _give(self, node, lo, hi, more):
        """Every place of this node grows by `more`. The halves will hear about it later."""
        self.sum[node] += more * (hi - lo + 1)
        self.waiting[node] += more

    def _push(self, node, lo, hi):
        """Hand the note of this node down to its halves."""
        mid = (lo + hi) // 2
        self._give(2 * node, lo, mid, self.waiting[node])
        self._give(2 * node + 1, mid + 1, hi, self.waiting[node])
        self.waiting[node] = 0

    def add(self, first, last, more):
        self._add(1, 0, self.n - 1, first, last, more)

    def _add(self, node, lo, hi, first, last, more):
        if hi < first or last < lo:
            return
        if first <= lo and hi <= last:
            self._give(node, lo, hi, more)
            return
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        self._add(2 * node, lo, mid, first, last, more)
        self._add(2 * node + 1, mid + 1, hi, first, last, more)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]

    def query(self, first, last):
        return self._query(1, 0, self.n - 1, first, last)

    def _query(self, node, lo, hi, first, last):
        if hi < first or last < lo:
            return 0
        if first <= lo and hi <= last:
            return self.sum[node]
        self._push(node, lo, hi)
        mid = (lo + hi) // 2
        return self._query(2 * node, lo, mid, first, last) + self._query(2 * node + 1, mid + 1, hi, first, last)


if __name__ == "__main__":
    tree = LazySegmentTree([5, 8, 6, 3, 2, 7, 2, 6])
    tree.add(0, 5, 3)
    print(tree.query(2, 2), tree.query(0, 7))   # 9 57
