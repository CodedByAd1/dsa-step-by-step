class FenwickTree:
    """Sums of ranges, with places that count from 1."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.tree = [0] + list(numbers)
        for i in range(1, self.n + 1):
            up = i + self._last_one(i)          # the next larger node above node i
            if up <= self.n:
                self.tree[up] += self.tree[i]

    @staticmethod
    def _last_one(i):
        """The value of the last 1 of i in binary: 6 is 110, and its last 1 stands for 2."""
        return i & -i

    def add(self, place, more):
        while place <= self.n:
            self.tree[place] += more
            place += self._last_one(place)

    def sum_up_to(self, place):
        total = 0
        while place > 0:
            total += self.tree[place]
            place -= self._last_one(place)
        return total

    def query(self, first, last):
        return self.sum_up_to(last) - self.sum_up_to(first - 1)


if __name__ == "__main__":
    tree = FenwickTree([5, 8, 6, 3, 2, 7, 2, 6])
    print(tree.query(3, 7))   # 20
    tree.add(4, 6)
    print(tree.query(3, 7))   # 26
