def edit_distance(x, y):
    """Return only the number of changes, keeping one row instead of the whole table."""
    if len(y) > len(x):
        x, y = y, x                              # make the row as short as possible
    row = list(range(len(y) + 1))
    for i, a in enumerate(x, start=1):
        diagonal, row[0] = row[0], i
        for j, b in enumerate(y, start=1):
            above = row[j]
            row[j] = diagonal if a == b else 1 + min(diagonal, above, row[j - 1])
            diagonal = above
    return row[-1]


if __name__ == "__main__":
    print(edit_distance("KITTEN", "SITTING"))   # 3
