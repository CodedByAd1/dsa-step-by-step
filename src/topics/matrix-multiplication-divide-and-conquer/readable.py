def add(x, y):
    return [[p + q for p, q in zip(r, s)] for r, s in zip(x, y)]


def cut(m):
    """Return the four quarters: top left, top right, bottom left, bottom right."""
    h = len(m) // 2
    return ([row[:h] for row in m[:h]], [row[h:] for row in m[:h]],
            [row[:h] for row in m[h:]], [row[h:] for row in m[h:]])


def join(c11, c12, c21, c22):
    return [p + q for p, q in zip(c11, c12)] + [p + q for p, q in zip(c21, c22)]


def multiply(a, b):
    """Both matrices are square, and their size is 1, 2, 4, 8 and so on."""
    if len(a) == 1:
        return [[a[0][0] * b[0][0]]]
    a11, a12, a21, a22 = cut(a)
    b11, b12, b21, b22 = cut(b)
    return join(add(multiply(a11, b11), multiply(a12, b21)),
                add(multiply(a11, b12), multiply(a12, b22)),
                add(multiply(a21, b11), multiply(a22, b21)),
                add(multiply(a21, b12), multiply(a22, b22)))


if __name__ == "__main__":
    print(multiply([[1, 2], [3, 4]], [[5, 6], [7, 8]]))   # [[19, 22], [43, 50]]
