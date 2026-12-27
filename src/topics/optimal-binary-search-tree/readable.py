from math import inf


def optimal_tree(hits, misses=None):
    """hits[i] is how often key i is searched for.

    misses[i] is how often a search ends in the gap before key i. The last one is
    the gap after all keys. Return the total number of looks, and the tree
    as (key, left, right).
    """
    n = len(hits)
    misses = misses or [0] * (n + 1)
    # cost[i][j] is for the keys from i up to, but not including, j.
    cost = [[0] * (n + 1) for _ in range(n + 1)]
    root = [[0] * (n + 1) for _ in range(n + 1)]
    for length in range(1, n + 1):
        for i in range(n - length + 1):
            j = i + length
            total = sum(hits[i:j]) + sum(misses[i:j + 1])   # they all look at the root
            cost[i][j] = inf
            for r in range(i, j):
                looks = cost[i][r] + cost[r + 1][j] + total
                if looks < cost[i][j]:
                    cost[i][j] = looks
                    root[i][j] = r

    def build(i, j):
        if i == j:
            return None
        r = root[i][j]
        return r, build(i, r), build(r + 1, j)

    return cost[0][n], build(0, n)


if __name__ == "__main__":
    looks, tree = optimal_tree([4, 2, 6, 3])
    print(looks)   # 26
    print(tree)    # (2, (0, None, (1, None, None)), (3, None, None))
