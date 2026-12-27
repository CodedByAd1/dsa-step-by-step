def count_queens(n):
    """Count all solutions. Each number is a row of bits, one for each column."""
    full = (1 << n) - 1

    def place(cols, left, right):
        if cols == full:
            return 1
        total = 0
        free = full & ~(cols | left | right)        # all safe fields of this row at once
        while free:
            queen = free & -free                    # the lowest bit
            free ^= queen
            total += place(cols | queen, (left | queen) << 1, (right | queen) >> 1)
        return total

    return place(0, 0, 0)


if __name__ == "__main__":
    print(count_queens(8))   # 92
