def match_zeros(table):
    """Choose as many zeros as possible, no two in one row or column. Return the row of each column."""
    n = len(table)
    row_of = [None] * n

    def find(r, asked):
        for c in range(n):
            if table[r][c] == 0 and c not in asked:
                asked.add(c)
                if row_of[c] is None or find(row_of[c], asked):
                    row_of[c] = r
                    return True
        return False

    for r in range(n):
        find(r, set())
    return row_of


def cover_zeros(table, row_of):
    """Return the rows and columns that hold all zeros, as few as possible."""
    n = len(table)
    open_rows = [r for r in range(n) if r not in row_of]
    columns = set()
    for r in open_rows:                        # the list grows while we go through it
        for c in range(n):
            if table[r][c] == 0 and c not in columns:
                columns.add(c)
                open_rows.append(row_of[c])
    return set(range(n)) - set(open_rows), columns


def hungarian(cost):
    """Return the column chosen for each row, so that the total cost is as small as possible."""
    n = len(cost)
    table = [[value - min(row) for value in row] for row in cost]
    for c in range(n):
        least = min(row[c] for row in table)
        for row in table:
            row[c] -= least

    while True:
        row_of = match_zeros(table)
        if None not in row_of:
            return [row_of.index(r) for r in range(n)]
        rows, columns = cover_zeros(table, row_of)
        least = min(table[r][c] for r in range(n) for c in range(n) if r not in rows and c not in columns)
        for r in range(n):
            for c in range(n):
                if r not in rows and c not in columns:
                    table[r][c] -= least       # no line: subtract
                elif r in rows and c in columns:
                    table[r][c] += least       # two lines cross: add


if __name__ == "__main__":
    cost = [[8, 4, 7], [5, 2, 3], [9, 4, 8]]
    chosen = hungarian(cost)
    print(chosen)                                           # [0, 2, 1]
    print(sum(cost[r][c] for r, c in enumerate(chosen)))    # 15
