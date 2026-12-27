def solve(grid):
    """Fill the zeros of a grid with 9 rows. Return False if there is no solution."""
    def fitting(r, c):
        taken = set(grid[r]) | {row[c] for row in grid}
        top, left = r // 3 * 3, c // 3 * 3
        for row in grid[top:top + 3]:
            taken |= set(row[left:left + 3])
        return [d for d in range(1, 10) if d not in taken]

    empty = [(r, c) for r in range(9) for c in range(9) if grid[r][c] == 0]
    if not empty:
        return True
    r, c = min(empty, key=lambda field: len(fitting(*field)))      # the field with the fewest digits
    for digit in fitting(r, c):
        grid[r][c] = digit
        if solve(grid):
            return True
    grid[r][c] = 0                      # no digit worked, so go back
    return False


if __name__ == "__main__":
    puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
    grid = [[int(d) for d in puzzle[i:i + 9]] for i in range(0, 81, 9)]
    print(solve(grid), "".join(map(str, grid[0])))   # True 534678912
