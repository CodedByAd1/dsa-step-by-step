def turn(a, b, c):
    """Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def half(points):
    """The corners along one side of the hull, without the last one."""
    chain = []
    for p in points:
        while len(chain) > 1 and turn(chain[-2], chain[-1], p) <= 0:
            chain.pop()
        chain.append(p)
    return chain[:-1]                       # the other half begins with this point


def convex_hull(points):
    """Return the corners of the hull, going around to the left."""
    points = sorted(points)                 # by x, no angles needed
    if len(points) < 2:
        return points
    return half(points) + half(points[::-1])


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    print(convex_hull(points))              # [(12, 14), (70, 8), (90, 34), (76, 54), (30, 50)]
