def solve(grid):
    """Keep the digits of each row, column and block as bits, so that nothing is counted twice."""
    rows, cols, blocks = [0] * 9, [0] * 9, [0] * 9
    empty = []
    for r in range(9):
        for c in range(9):
            if grid[r][c]:
                bit = 1 << grid[r][c]
                rows[r] |= bit
                cols[c] |= bit
                blocks[r // 3 * 3 + c // 3] |= bit
            else:
                empty.append((r, c))

    def fill():
        if not empty:
            return True
        def free(field):
            r, c = field
            return 0b1111111110 & ~(rows[r] | cols[c] | blocks[r // 3 * 3 + c // 3])

        i = min(range(len(empty)), key=lambda k: bin(free(empty[k])).count("1"))
        empty[i], empty[-1] = empty[-1], empty[i]
        r, c = field = empty.pop()
        b, bits = r // 3 * 3 + c // 3, free(field)
        while bits:
            bit = bits & -bits
            bits ^= bit
            rows[r] |= bit
            cols[c] |= bit
            blocks[b] |= bit
            grid[r][c] = bit.bit_length() - 1
            if fill():
                return True
            rows[r] ^= bit
            cols[c] ^= bit
            blocks[b] ^= bit
        grid[r][c] = 0
        empty.append(field)
        return False

    return fill()


if __name__ == "__main__":
    puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079"
    grid = [[int(d) for d in puzzle[i:i + 9]] for i in range(0, 81, 9)]
    print(solve(grid), "".join(map(str, grid[0])))   # True 534678912
