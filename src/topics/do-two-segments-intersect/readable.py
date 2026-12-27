def turn(a, b, c):
    """Above 0 if c lies left of the line from a to b, below 0 if it lies right of it."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def between(a, b, p):
    """For a point p on the endless line through a and b: is it between them?"""
    return min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def intersect(a, b, c, d):
    """Do the lines a-b and c-d share a point?"""
    c_side, d_side = turn(a, b, c), turn(a, b, d)
    a_side, b_side = turn(c, d, a), turn(c, d, b)
    if c_side * d_side < 0 and a_side * b_side < 0:     # different sides, both times
        return True
    return (
        (c_side == 0 and between(a, b, c))              # an end lies on the other line
        or (d_side == 0 and between(a, b, d))
        or (a_side == 0 and between(c, d, a))
        or (b_side == 0 and between(c, d, b))
    )


if __name__ == "__main__":
    print(intersect((14, 12), (84, 48), (24, 50), (70, 10)))    # True
    print(intersect((10, 10), (40, 25), (60, 35), (90, 50)))    # False: on one line, but apart
