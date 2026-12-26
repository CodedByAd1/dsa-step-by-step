def lcs(x, y):
    """Return one longest common subsequence of x and y."""
    m, n = len(x), len(y)
    # table[i][j] is the answer's length for
    # the first i letters of x and the first j letters of y.
    table = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if x[i - 1] == y[j - 1]:
                table[i][j] = table[i - 1][j - 1] + 1
            else:
                table[i][j] = max(table[i - 1][j], table[i][j - 1])

    # Walk back from the last cell to collect the letters.
    letters = []
    i, j = m, n
    while i > 0 and j > 0:
        if x[i - 1] == y[j - 1]:
            letters.append(x[i - 1])
            i -= 1
            j -= 1
        elif table[i - 1][j] >= table[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(letters))


if __name__ == "__main__":
    print(lcs("STONE", "LONGEST"))   # ONE
