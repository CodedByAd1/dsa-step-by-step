from math import inf


def hungarian(cost):
    """Same result in O(n³). Add one row at a time, and never write into the table.

    A cell counts as zero if cost[r][c] == row_price[r] + column_price[c].
    """
    n = len(cost)
    row_price = [0] * n
    column_price = [0] * (n + 1)
    row_of = [None] * (n + 1)                  # column n is an extra one, where each new row starts

    for new_row in range(n):
        row_of[n] = new_row
        column = n
        gap = [inf] * n                        # how far each open column is from having a zero
        came_from = [n] * n
        closed = [False] * (n + 1)
        while row_of[column] is not None:
            closed[column] = True
            r = row_of[column]
            for c in range(n):
                if not closed[c] and cost[r][c] - row_price[r] - column_price[c] < gap[c]:
                    gap[c] = cost[r][c] - row_price[r] - column_price[c]
                    came_from[c] = column
            nearest = min((c for c in range(n) if not closed[c]), key=gap.__getitem__)
            step = gap[nearest]
            for c in range(n + 1):
                if closed[c]:
                    row_price[row_of[c]] += step
                    column_price[c] -= step
                elif c < n:
                    gap[c] -= step
            column = nearest
        while column != n:                     # move the rows along the path that was found
            row_of[column] = row_of[came_from[column]]
            column = came_from[column]
        row_of[n] = None

    return [row_of.index(r) for r in range(n)]


if __name__ == "__main__":
    cost = [[8, 4, 7], [5, 2, 3], [9, 4, 8]]
    chosen = hungarian(cost)
    print(chosen)                                           # [0, 2, 1]
    print(sum(cost[r][c] for r, c in enumerate(chosen)))    # 15
