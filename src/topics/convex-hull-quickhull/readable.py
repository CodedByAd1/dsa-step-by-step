def turn(a, b, c):
    """How far c lies left of the line from a to b, times the length of the line."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def outside(a, b, points):
    """The points on the left of the line from a to b."""
    return [p for p in points if turn(a, b, p) > 0]


def corners_between(a, b, points):
    """The corners between a and b. All points lie left of the line from a to b."""
    if not points:
        return []
    far = max(points, key=lambda p: (turn(a, b, p), p))     # at the same distance, any end of the row will do
    # points in the triangle a, far, b are in neither list
    return (
        corners_between(a, far, outside(a, far, points))
        + [far]
        + corners_between(far, b, outside(far, b, points))
    )


def convex_hull(points):
    """Return the corners of the hull, going around to the right."""
    left, right = min(points), max(points)
    if left == right:
        return [left]
    above = corners_between(left, right, outside(left, right, points))
    below = corners_between(right, left, outside(right, left, points))
    return [left] + above + [right] + below


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    print(convex_hull(points))      # [(12, 14), (30, 50), (76, 54), (90, 34), (70, 8)]
