def transpose(triplets, columns):
    """Turn a sparse matrix over, reading the triplets (row, column, value) only twice."""
    count = [0] * columns
    for _, c, _ in triplets:
        count[c] += 1

    # next_place[c] is where the next triplet of column c belongs.
    next_place = [0] * columns
    for c in range(1, columns):
        next_place[c] = next_place[c - 1] + count[c - 1]

    result = [None] * len(triplets)
    for r, c, value in triplets:
        result[next_place[c]] = (c, r, value)
        next_place[c] += 1
    return result


if __name__ == "__main__":
    a = [(0, 2, 3), (1, 0, 4), (2, 1, 5), (2, 3, 6)]
    print(transpose(a, 4))   # [(0, 1, 4), (1, 2, 5), (2, 0, 3), (3, 2, 6)]
