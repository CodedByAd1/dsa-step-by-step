def to_triplets(matrix):
    """Return the size and a list of (row, column, value) for each number that is not 0."""
    triplets = []
    for r, row in enumerate(matrix):
        for c, value in enumerate(row):
            if value != 0:
                triplets.append((r, c, value))
    return (len(matrix), len(matrix[0])), triplets


def to_matrix(size, triplets):
    rows, columns = size
    matrix = [[0] * columns for _ in range(rows)]
    for r, c, value in triplets:
        matrix[r][c] = value
    return matrix


if __name__ == "__main__":
    matrix = [[0, 0, 3, 0],
              [4, 0, 0, 0],
              [0, 5, 0, 6]]
    size, triplets = to_triplets(matrix)
    print(size, triplets)                         # (3, 4) [(0, 2, 3), (1, 0, 4), (2, 1, 5), (2, 3, 6)]
    print(to_matrix(size, triplets) == matrix)    # True
