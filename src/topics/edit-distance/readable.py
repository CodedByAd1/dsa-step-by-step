def edit_distance(x, y):
    """Return the fewest changes that turn x into y, and a list of them."""
    m, n = len(x), len(y)
    # table[i][j] is for the first i letters of x and the first j letters of y.
    table = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        table[i][0] = i                        # remove every letter
    for j in range(n + 1):
        table[0][j] = j                        # add every letter
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if x[i - 1] == y[j - 1]:
                table[i][j] = table[i - 1][j - 1]
            else:
                replace = table[i - 1][j - 1]
                remove = table[i - 1][j]
                add = table[i][j - 1]
                table[i][j] = 1 + min(replace, remove, add)

    # Walk back from the last cell to find the changes.
    changes = []
    i, j = m, n
    while i > 0 or j > 0:
        if i > 0 and j > 0 and x[i - 1] == y[j - 1]:
            i, j = i - 1, j - 1
        elif i > 0 and j > 0 and table[i][j] == table[i - 1][j - 1] + 1:
            changes.append(f"replace {x[i - 1]} by {y[j - 1]}")
            i, j = i - 1, j - 1
        elif i > 0 and table[i][j] == table[i - 1][j] + 1:
            changes.append(f"remove {x[i - 1]}")
            i -= 1
        else:
            changes.append(f"add {y[j - 1]}")
            j -= 1
    return table[m][n], changes[::-1]


if __name__ == "__main__":
    distance, changes = edit_distance("KITTEN", "SITTING")
    print(distance)                # 3
    print(", ".join(changes))      # replace K by S, replace E by I, add G
