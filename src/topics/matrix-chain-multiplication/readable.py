from math import inf


def matrix_chain(sizes):
    """Matrix i has sizes[i] rows and sizes[i + 1] columns.

    Return the fewest multiplications and the order that needs them.
    """
    n = len(sizes) - 1
    cost = [[0] * n for _ in range(n)]     # cost[i][j] is for the matrices i to j
    split = [[0] * n for _ in range(n)]    # the last multiplication comes after this matrix
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            cost[i][j] = inf
            for k in range(i, j):
                last_step = sizes[i] * sizes[k + 1] * sizes[j + 1]
                total = cost[i][k] + cost[k + 1][j] + last_step
                if total < cost[i][j]:
                    cost[i][j] = total
                    split[i][j] = k

    def order(i, j):
        if i == j:
            return chr(ord("A") + i)
        k = split[i][j]
        return "(" + order(i, k) + order(k + 1, j) + ")"

    return cost[0][n - 1], order(0, n - 1)


if __name__ == "__main__":
    print(matrix_chain([40, 20, 30, 10, 30]))   # (26000, '((A(BC))D)')
