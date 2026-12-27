class Box:
    def __init__(self):
        self.sum = 0
        self.left = self.right = None           # made only when they are needed


class DynamicSegmentTree:
    """Sums over the places 1 to size, which may be a very large number."""

    def __init__(self, size):
        self.size = size
        self.root = Box()

    def add(self, place, value):
        box, lo, hi = self.root, 1, self.size
        while True:
            box.sum += value
            if lo == hi:
                return
            mid = (lo + hi) // 2
            if place <= mid:
                box.left = box.left or Box()
                box, hi = box.left, mid
            else:
                box.right = box.right or Box()
                box, lo = box.right, mid + 1

    def query(self, first, last):
        return self._query(self.root, 1, self.size, first, last)

    def _query(self, box, lo, hi, first, last):
        if box is None or hi < first or last < lo:      # nothing was ever added here
            return 0
        if first <= lo and hi <= last:
            return box.sum
        mid = (lo + hi) // 2
        return self._query(box.left, lo, mid, first, last) + self._query(box.right, mid + 1, hi, first, last)


if __name__ == "__main__":
    tree = DynamicSegmentTree(1_000_000_000)
    tree.add(12, 5)
    tree.add(999_999_999, 8)
    tree.add(14, 3)
    print(tree.query(10, 40), tree.query(1, 1_000_000_000))   # 8 16
