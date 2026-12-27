def solve_queens(n):
    """Return the column of the queen in each row, or None if there is no solution."""
    queens = []

    def safe(row, col):
        return all(c != col and abs(c - col) != row - r for r, c in enumerate(queens))

    def place(row):
        if row == n:
            return True
        for col in range(n):
            if safe(row, col):
                queens.append(col)
                if place(row + 1):
                    return True
                queens.pop()            # it led nowhere, so take it back
        return False

    return queens if place(0) else None


if __name__ == "__main__":
    print(solve_queens(4), solve_queens(3))   # [1, 3, 0, 2] None
