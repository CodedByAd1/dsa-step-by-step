def turn(a, b, c):
    """Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def distance(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def convex_hull(points):
    """Return the corners of the hull, going around to the left."""
    start = min(points)                     # the leftmost point
    hull = [start]
    while True:
        here = hull[-1]
        best = None
        for p in points:
            if p == here:
                continue
            t = turn(here, best, p) if best else -1
            # p lies right of the string, or on it but farther away
            if t < 0 or (t == 0 and distance(here, p) > distance(here, best)):
                best = p
        if best is None or best == start:
            return hull                     # back at the first corner
        hull.append(best)


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    print(convex_hull(points))              # [(12, 14), (70, 8), (90, 34), (76, 54), (30, 50)]
