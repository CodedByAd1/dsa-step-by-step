from math import inf


class SegmentTree:
    """The smallest number of a range. Places count from 0, and both ends of a range belong to it."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.least = [inf] * (4 * self.n)
        self._build(numbers, 1, 0, self.n - 1)

    def _build(self, numbers, box, lo, hi):
        """The box with number `box` stands for places lo to hi. Its halves are 2 * box and 2 * box + 1."""
        if lo == hi:
            self.least[box] = numbers[lo]
            return
        mid = (lo + hi) // 2
        self._build(numbers, 2 * box, lo, mid)
        self._build(numbers, 2 * box + 1, mid + 1, hi)
        self.least[box] = min(self.least[2 * box], self.least[2 * box + 1])

    def query(self, first, last):
        return self._query(1, 0, self.n - 1, first, last)

    def _query(self, box, lo, hi, first, last):
        if hi < first or last < lo:             # outside
            return inf
        if first <= lo and hi <= last:          # completely inside
            return self.least[box]
        mid = (lo + hi) // 2
        return min(self._query(2 * box, lo, mid, first, last), self._query(2 * box + 1, mid + 1, hi, first, last))

    def change(self, place, value):
        self._change(1, 0, self.n - 1, place, value)

    def _change(self, box, lo, hi, place, value):
        if lo == hi:
            self.least[box] = value
            return
        mid = (lo + hi) // 2
        if place <= mid:
            self._change(2 * box, lo, mid, place, value)
        else:
            self._change(2 * box + 1, mid + 1, hi, place, value)
        self.least[box] = min(self.least[2 * box], self.least[2 * box + 1])


if __name__ == "__main__":
    tree = SegmentTree([5, 8, 6, 3, 2, 7, 2, 6])
    print(tree.query(2, 6))   # 2
    tree.change(4, 9)
    print(tree.query(2, 6))   # 2
