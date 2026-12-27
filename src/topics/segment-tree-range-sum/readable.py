class SegmentTree:
    """Sums of ranges. Places count from 0, and both ends of a range belong to it."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.sum = [0] * (4 * self.n)
        self._build(numbers, 1, 0, self.n - 1)

    def _build(self, numbers, node, lo, hi):
        """The node with number `node` stands for places lo to hi. Its halves are 2 * node and 2 * node + 1."""
        if lo == hi:
            self.sum[node] = numbers[lo]
            return
        mid = (lo + hi) // 2
        self._build(numbers, 2 * node, lo, mid)
        self._build(numbers, 2 * node + 1, mid + 1, hi)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]

    def query(self, first, last):
        return self._query(1, 0, self.n - 1, first, last)

    def _query(self, node, lo, hi, first, last):
        if hi < first or last < lo:             # outside
            return 0
        if first <= lo and hi <= last:          # completely inside
            return self.sum[node]
        mid = (lo + hi) // 2
        return self._query(2 * node, lo, mid, first, last) + self._query(2 * node + 1, mid + 1, hi, first, last)

    def change(self, place, value):
        self._change(1, 0, self.n - 1, place, value)

    def _change(self, node, lo, hi, place, value):
        if lo == hi:
            self.sum[node] = value
            return
        mid = (lo + hi) // 2
        if place <= mid:
            self._change(2 * node, lo, mid, place, value)
        else:
            self._change(2 * node + 1, mid + 1, hi, place, value)
        self.sum[node] = self.sum[2 * node] + self.sum[2 * node + 1]


if __name__ == "__main__":
    tree = SegmentTree([5, 8, 6, 3, 2, 7, 2, 6])
    print(tree.query(2, 6))   # 20
    tree.change(3, 9)
    print(tree.query(2, 6))   # 26
