class SparseTable:
    """The smallest number of any range. Places count from 0."""

    def __init__(self, numbers):
        self.table = [list(numbers)]            # table[k][i] is for the 2^k numbers from place i on
        half = 1
        while 2 * half <= len(numbers):
            row = self.table[-1]
            self.table.append([min(row[i], row[i + half]) for i in range(len(row) - half)])
            half *= 2

    def smallest(self, first, last):
        k = (last - first + 1).bit_length() - 1             # the largest 2^k that fits
        return min(self.table[k][first], self.table[k][last - 2 ** k + 1])


if __name__ == "__main__":
    table = SparseTable([5, 8, 6, 3, 2, 7, 4, 6])
    print(table.smallest(1, 6), table.smallest(5, 7))   # 2 4
