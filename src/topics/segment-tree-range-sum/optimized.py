class SegmentTree:
    """The numbers are the second half of one list, and tree[i] = tree[2i] + tree[2i + 1]. No recursion."""

    def __init__(self, numbers):
        self.n = len(numbers)
        self.tree = [0] * self.n + list(numbers)
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]

    def query(self, first, last):
        total = 0
        left, right = first + self.n, last + self.n + 1     # right is just behind the range
        while left < right:
            if left % 2:                        # a right child, so its parent is too large
                total += self.tree[left]
                left += 1
            if right % 2:
                right -= 1
                total += self.tree[right]
            left //= 2
            right //= 2
        return total

    def change(self, place, value):
        i = place + self.n
        self.tree[i] = value
        while i > 1:
            i //= 2
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]


if __name__ == "__main__":
    tree = SegmentTree([5, 8, 6, 3, 2, 7, 2, 6])
    print(tree.query(2, 6))   # 20
    tree.change(3, 9)
    print(tree.query(2, 6))   # 26
