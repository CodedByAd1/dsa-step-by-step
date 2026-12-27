JUMPS = [(-2, 1), (-1, 2), (1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1)]


def knights_tour(n, row, col):
    """Return a board on which every field holds the number of the move that visits it, or None."""
    board = [[0] * n for _ in range(n)]

    def free(r, c):
        return [(r + a, c + b) for a, b in JUMPS if 0 <= r + a < n and 0 <= c + b < n and board[r + a][c + b] == 0]

    def go(r, c, k):
        board[r][c] = k
        if k == n * n:
            return True
        # Warnsdorff's rule: first the field from which the fewest ways go on.
        for a, b in sorted(free(r, c), key=lambda field: len(free(*field))):
            if go(a, b, k + 1):
                return True
        board[r][c] = 0                 # stuck, so take the move back
        return False

    return board if go(row, col, 1) else None


if __name__ == "__main__":
    for line in knights_tour(5, 0, 0):
        print(*line)
