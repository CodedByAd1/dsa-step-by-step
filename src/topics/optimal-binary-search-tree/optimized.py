from itertools import accumulate
from math import inf


def fewest_looks(hits, misses=None):
    """Knuth's shortcut: the best root of i..j lies between the best roots of i..j-1 and i+1..j."""
    n = len(hits)
    misses = misses or [0] * (n + 1)
    hits_before = [0, *accumulate(hits)]
    misses_before = [0, *accumulate(misses)]
    cost = [[0] * (n + 1) for _ in range(n + 1)]
    root = [[0] * (n + 1) for _ in range(n + 1)]
    for i in range(n):
        cost[i][i + 1] = hits[i] + misses[i] + misses[i + 1]
        root[i][i + 1] = i
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length
            total = hits_before[j] - hits_before[i] + misses_before[j + 1] - misses_before[i]
            best = inf
            for r in range(root[i][j - 1], root[i + 1][j] + 1):   # only these roots
                looks = cost[i][r] + cost[r + 1][j]
                if looks < best:
                    best = looks
                    root[i][j] = r
            cost[i][j] = best + total
    return cost[0][n]


if __name__ == "__main__":
    print(fewest_looks([4, 2, 6, 3]))   # 26
