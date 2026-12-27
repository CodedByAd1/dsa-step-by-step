from functools import cmp_to_key


def turn(a, b, c):
    """Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def convex_hull(points):
    """Return the corners of the hull, going around to the left."""
    start = min(points, key=lambda p: (p[1], p[0]))         # the lowest point

    def by_angle(a, b):
        t = turn(start, a, b)
        if t:
            return -1 if t > 0 else 1
        return distance(a) - distance(b)                    # same angle: the nearer one first

    def distance(p):
        return (p[0] - start[0]) ** 2 + (p[1] - start[1]) ** 2

    others = sorted((p for p in points if p != start), key=cmp_to_key(by_angle))
    stack = [start]
    for p in others:
        while len(stack) > 1 and turn(stack[-2], stack[-1], p) <= 0:
            stack.pop()                                     # no left turn, so this is not a corner
        stack.append(p)
    return stack


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    print(convex_hull(points))      # [(70, 8), (90, 34), (76, 54), (30, 50), (12, 14)]
