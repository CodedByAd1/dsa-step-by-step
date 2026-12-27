class IntervalSegmentTree:
    """Finds all intervals that contain a place. Places go from 1 to size."""

    def __init__(self, intervals, size):
        self.size = size
        self.names = [[] for _ in range(4 * size)]      # the intervals written into each node
        for i, (start, end) in enumerate(intervals):
            self._store(1, 1, size, i, start, end)

    def _store(self, node, lo, hi, i, start, end):
        if hi < start or end < lo:
            return
        if start <= lo and hi <= end:           # the node lies inside the interval
            self.names[node].append(i)
            return
        mid = (lo + hi) // 2
        self._store(2 * node, lo, mid, i, start, end)
        self._store(2 * node + 1, mid + 1, hi, i, start, end)

    def containing(self, place):
        found = []
        node, lo, hi = 1, 1, self.size
        while True:
            found += self.names[node]
            if lo == hi:
                return found
            mid = (lo + hi) // 2
            if place <= mid:
                node, hi = 2 * node, mid
            else:
                node, lo = 2 * node + 1, mid + 1


if __name__ == "__main__":
    tree = IntervalSegmentTree([(2, 6), (5, 11), (1, 3), (8, 14), (10, 16), (4, 5)], 16)
    print(sorted(tree.containing(12)))   # [3, 4]
