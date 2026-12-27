def add(x, y):
    return [[p + q for p, q in zip(r, s)] for r, s in zip(x, y)]


def subtract(x, y):
    return [[p - q for p, q in zip(r, s)] for r, s in zip(x, y)]


def cut(m):
    """Return the four quarters: top left, top right, bottom left, bottom right."""
    h = len(m) // 2
    return ([row[:h] for row in m[:h]], [row[h:] for row in m[:h]],
            [row[:h] for row in m[h:]], [row[h:] for row in m[h:]])


def join(c11, c12, c21, c22):
    return [p + q for p, q in zip(c11, c12)] + [p + q for p, q in zip(c21, c22)]


def strassen(a, b):
    """Both matrices are square, and their size is 1, 2, 4, 8 and so on."""
    if len(a) == 1:
        return [[a[0][0] * b[0][0]]]
    a11, a12, a21, a22 = cut(a)
    b11, b12, b21, b22 = cut(b)
    m1 = strassen(add(a11, a22), add(b11, b22))
    m2 = strassen(add(a21, a22), b11)
    m3 = strassen(a11, subtract(b12, b22))
    m4 = strassen(a22, subtract(b21, b11))
    m5 = strassen(add(a11, a12), b22)
    m6 = strassen(subtract(a21, a11), add(b11, b12))
    m7 = strassen(subtract(a12, a22), add(b21, b22))
    return join(add(subtract(add(m1, m4), m5), m7),
                add(m3, m5),
                add(m2, m4),
                add(add(subtract(m1, m2), m3), m6))


if __name__ == "__main__":
    print(strassen([[1, 2], [3, 4]], [[5, 6], [7, 8]]))   # [[19, 22], [43, 50]]
