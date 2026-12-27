def transpose(triplets, columns):
    """Turn a sparse matrix over. The triplets (row, column, value) are sorted by row, and so is the result."""
    result = []
    for column in range(columns):
        for r, c, value in triplets:
            if c == column:
                result.append((c, r, value))
    return result


if __name__ == "__main__":
    a = [(0, 2, 3), (1, 0, 4), (2, 1, 5), (2, 3, 6)]
    print(transpose(a, 4))   # [(0, 1, 4), (1, 2, 5), (2, 0, 3), (3, 2, 6)]
