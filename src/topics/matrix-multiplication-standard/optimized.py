def multiply(a, b):
    """The same work, but every row is read from left to right, as memory stores it."""
    p = len(b[0])
    c = []
    for row_a in a:
        row_c = [0] * p
        for value, row_b in zip(row_a, b):
            if value:                       # a zero adds nothing
                for j in range(p):
                    row_c[j] += value * row_b[j]
        c.append(row_c)
    return c


if __name__ == "__main__":
    a = [[1, 2, 3], [4, 5, 6]]
    b = [[7, 1], [2, 0], [3, 5]]
    print(multiply(a, b))   # [[20, 16], [56, 34]]
