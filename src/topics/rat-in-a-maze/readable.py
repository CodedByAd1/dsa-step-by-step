def solve_maze(maze):
    """The rows of the maze have # for a wall and . for a free field. Return the way as a list of (row, column), or None."""
    n, m = len(maze), len(maze[0])
    visited = [[False] * m for _ in range(n)]
    way = []

    def walk(r, c):
        if not (0 <= r < n and 0 <= c < m) or maze[r][c] == "#" or visited[r][c]:
            return False
        visited[r][c] = True
        way.append((r, c))
        if (r, c) == (n - 1, m - 1):
            return True
        if walk(r + 1, c) or walk(r, c + 1) or walk(r - 1, c) or walk(r, c - 1):
            return True
        way.pop()                       # a dead end, so go back
        return False

    return way if walk(0, 0) else None


if __name__ == "__main__":
    print(solve_maze(["..#", "#..", "..."]))   # [(0, 0), (0, 1), (1, 1), (2, 1), (2, 2)]
