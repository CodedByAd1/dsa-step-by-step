def path_matrix(matrix):
    """Same result, but each row is one large number, and OR joins two rows at once."""
    n = len(matrix)
    rows = [sum(cell << j for j, cell in enumerate(row)) for row in matrix]   # bit j is column j
    for k in range(n):
        for i in range(n):
            if rows[i] >> k & 1:               # i reaches k, so i reaches all that k reaches
                rows[i] |= rows[k]
    return [[row >> j & 1 for j in range(n)] for row in rows]


if __name__ == "__main__":
    matrix = [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, 0],
    ]
    for row in path_matrix(matrix):
        print(*row)
    # 0 1 1 1
    # 0 0 1 1
    # 0 0 0 1
    # 0 0 0 0
