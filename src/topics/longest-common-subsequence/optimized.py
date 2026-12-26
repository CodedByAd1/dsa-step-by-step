def lcs_length(x, y):
    """Return only the length, keeping one row instead of the whole table."""
    if len(y) > len(x):
        x, y = y, x                  # make the row as short as possible
    row = [0] * (len(y) + 1)
    for a in x:
        diagonal = 0                 # the cell above and to the left
        for j, b in enumerate(y, start=1):
            above = row[j]
            if a == b:
                row[j] = diagonal + 1
            elif row[j - 1] > above:
                row[j] = row[j - 1]
            diagonal = above
    return row[-1]


if __name__ == "__main__":
    print(lcs_length("STONE", "LONGEST"))   # 3
