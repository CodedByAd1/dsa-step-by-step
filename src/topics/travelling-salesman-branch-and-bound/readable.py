from heapq import heappop, heappush
from math import inf


def reduce(table):
    """Subtract the smallest number from each row and each column. Return their sum."""
    total = 0
    n = len(table)
    for i in range(n):
        low = min(table[i])
        if 0 < low < inf:
            table[i] = [v - low for v in table[i]]
            total += low
    for j in range(n):
        low = min(row[j] for row in table)
        if 0 < low < inf:
            for row in table:
                row[j] -= low
            total += low
    return total


def shortest_trip(way):
    """way[a][b] is the length from town a to town b, or inf. The trip starts at town 0."""
    n = len(way)
    table = [[inf if a == b else way[a][b] for b in range(n)] for a in range(n)]
    best, trip = inf, []
    # Each open node: its bound, the number of towns left (so that longer ways come first), its way, its table.
    open_nodes = [(reduce(table), n - 1, [0], table)]
    while open_nodes:
        bound, left, visited, table = heappop(open_nodes)
        if bound >= best:
            break                                   # no open node can be better
        a = visited[-1]
        if left == 0:
            total = bound + table[a][0]
            if total < best:
                best, trip = total, visited + [0]
            continue
        for b in range(n):
            if b in visited or table[a][b] == inf:
                continue
            next_table = [row[:] for row in table]
            next_table[a] = [inf] * n               # a was left
            for row in next_table:
                row[b] = inf                        # b was entered
            if left > 1:
                next_table[b][0] = inf              # do not go home yet
            total = bound + table[a][b] + reduce(next_table)
            if total < best:
                heappush(open_nodes, (total, left - 1, visited + [b], next_table))
    return best, trip


if __name__ == "__main__":
    way = [
        [0, 10, 15, 20],
        [10, 0, 35, 25],
        [15, 35, 0, 30],
        [20, 25, 30, 0],
    ]
    print(shortest_trip(way))   # (80, [0, 1, 3, 2, 0])
