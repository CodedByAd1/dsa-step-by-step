"""Bowyer-Watson. The points must be different, and not all on one line."""
FAR = None      # stands for a point endlessly far away. A triangle with it is a side of the border


def turn(a, b, c):
    """Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def in_circle(a, b, c, p):
    """Does p lie inside the circle through a, b and c, which go around to the left?"""
    (ax, ay, a2), (bx, by, b2), (cx, cy, c2) = [
        (x - p[0], y - p[1], (x - p[0]) ** 2 + (y - p[1]) ** 2) for x, y in (a, b, c)
    ]
    return ax * (by * c2 - b2 * cy) - ay * (bx * c2 - b2 * cx) + a2 * (bx * cy - by * cx) > 0


def breaks_rule(triangle, p):
    a, b, c = triangle
    if c is not FAR:
        return in_circle(a, b, c, p)
    side = turn(a, b, p)                    # a border side: can p see it from outside?
    between = (p[0] - a[0]) * (p[0] - b[0]) + (p[1] - a[1]) * (p[1] - b[1]) < 0
    return side > 0 or (side == 0 and between)


def triangulate(points):
    """Return the triangles, each going around to the left."""
    a, b = points[:2]
    c = next(p for p in points if turn(a, b, p) != 0)
    if turn(a, b, c) < 0:
        a, b = b, a
    triangles = [(a, b, c), (b, a, FAR), (c, b, FAR), (a, c, FAR)]

    for p in points:
        if p in (a, b, c):
            continue
        broken = [t for t in triangles if breaks_rule(t, p)]
        sides = {side for x, y, z in broken for side in ((x, y), (y, z), (z, x))}
        triangles = [t for t in triangles if t not in broken]
        for x, y in sides:
            if (y, x) in sides:
                continue                    # between two broken triangles, so not at the rim of the hole
            if x is FAR:
                triangles.append((y, p, FAR))
            elif y is FAR:
                triangles.append((p, x, FAR))
            else:
                triangles.append((x, y, p))
    return [t for t in triangles if FAR not in t]


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    triangles = triangulate(points)
    print(len(triangles))                               # 11
    print(sorted(min(sorted(t) for t in triangles)))    # [(12, 14), (30, 50), (34, 30)]
