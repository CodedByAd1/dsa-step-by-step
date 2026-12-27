def path_matrix(matrix):
    """Return a matrix that has a 1 wherever there is a path from row to column."""
    n = len(matrix)
    path = [row[:] for row in matrix]          # keep the given matrix as it is
    for k in range(n):                         # paths may now go through k
        for i in range(n):
            for j in range(n):
                if path[i][k] and path[k][j]:
                    path[i][j] = 1
    return path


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
