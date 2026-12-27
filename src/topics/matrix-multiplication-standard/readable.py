def multiply(a, b):
    """a has m rows and n columns, b has n rows and p columns."""
    m, n, p = len(a), len(b), len(b[0])
    c = [[0] * p for _ in range(m)]
    for i in range(m):
        for j in range(p):
            for k in range(n):
                c[i][j] += a[i][k] * b[k][j]
    return c


if __name__ == "__main__":
    a = [[1, 2, 3], [4, 5, 6]]
    b = [[7, 1], [2, 0], [3, 5]]
    print(multiply(a, b))   # [[20, 16], [56, 34]]
