"""Overlays two shapes. Expects that no corner of one lies exactly on a side of the other."""
from fractions import Fraction
from math import atan2


def turn(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def area(corners):
    """Above 0 if the corners go around to the left."""
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(corners, corners[1:] + corners[:1])) / 2


def sides(corners):
    return list(zip(corners, corners[1:] + corners[:1]))


def crossing(a, b, c, d):
    """Where a-b and c-d cross, as exact fractions, or None."""
    if turn(a, b, c) * turn(a, b, d) > 0 or turn(c, d, a) * turn(c, d, b) > 0 or turn(c, d, a) == turn(c, d, b):
        return None
    part = Fraction(turn(c, d, a), turn(c, d, a) - turn(c, d, b))
    return a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part


def is_inside(corners, p):
    inside = False
    for a, b in sides(corners):
        if (a[1] > p[1]) != (b[1] > p[1]) and (turn(a, b, p) > 0) == (b[1] > a[1]):
            inside = not inside
    return inside


def cut(shape, other):
    """Cut the sides of a shape where they cross the other one. Return the pieces."""
    pieces = set()
    for a, b in sides(shape):
        points = [p for c, d in sides(other) if (p := crossing(a, b, c, d))]
        points.sort(key=lambda p: abs(p[0] - a[0]) + abs(p[1] - a[1]))      # from a to b
        points = [a, *points, b]
        pieces.update(zip(points, points[1:]))
    return pieces


def overlay(first, second):
    """Return (outline, in_first, in_second) for every region that belongs to a shape.

    If one shape lies completely inside the other, it is also a hole in the outer region.
    """
    shapes = [s if area(s) > 0 else s[::-1] for s in (first, second)]       # both go around to the left
    pieces = [cut(shapes[0], shapes[1]), cut(shapes[1], shapes[0])]

    neighbours = {}
    for a, b in pieces[0] | pieces[1]:
        neighbours.setdefault(a, []).append(b)
        neighbours.setdefault(b, []).append(a)
    for p, around in neighbours.items():
        around.sort(key=lambda q: atan2(q[1] - p[1], q[0] - p[0]))

    regions = []
    used = set()
    for start in [(a, b) for a in neighbours for b in neighbours[a]]:
        way = []
        a, b = start
        while (a, b) not in used:                                           # walk around one region
            used.add((a, b))
            way.append((a, b))
            around = neighbours[b]
            a, b = b, around[around.index(a) - 1]                           # the sharpest left turn
        outline = [a for a, b in way]
        if not way or area(outline) <= 0:
            continue                                                        # walked before, or around the outside

        def belongs_to(k):
            for a, b in way:
                if (a, b) in pieces[k]:
                    return True                                             # the shape lies on the left, as we do
                if (b, a) in pieces[k]:
                    return False
            return is_inside(shapes[k], outline[0])

        kinds = belongs_to(0), belongs_to(1)
        if any(kinds):
            regions.append((outline, *kinds))
    return regions


if __name__ == "__main__":
    field = [(10, 12), (60, 8), (66, 34), (44, 52), (14, 46)]
    flood = [(30, 26), (90, 16), (92, 48), (54, 56), (50, 36)]
    for outline, in_field, in_flood in sorted(overlay(field, flood), key=lambda r: r[1:]):
        print(in_field, in_flood, round(float(area(outline))))      # the last one, flooded field: True True 408
