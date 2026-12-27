def turn(a, b, c):
    """Above 0 if c lies left of the line from a to b, below 0 if it lies right of it."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def on_side(a, b, p):
    return turn(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def is_inside(corners, p):
    """Is p inside the shape? The border counts as inside."""
    inside = False
    for i, b in enumerate(corners):
        a = corners[i - 1]                              # the side from a to b
        if on_side(a, b, p):
            return True
        if (a[1] > p[1]) != (b[1] > p[1]):              # one end above p, one end not
            goes_up = b[1] > a[1]
            if (turn(a, b, p) > 0) == goes_up:          # the side is on the right of p
                inside = not inside
    return inside


if __name__ == "__main__":
    corners = [(10, 8), (40, 20), (56, 6), (92, 24), (74, 32), (86, 54), (58, 40), (40, 55), (30, 36), (8, 46)]
    print(is_inside(corners, (34, 28)))     # True
    print(is_inside(corners, (20, 50)))     # False
