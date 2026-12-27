from heapq import merge
from math import dist, inf


def height(p):
    return p[1]


def closest_in(points):
    """Take points sorted by x. Return the closest pair and the points sorted by y."""
    if len(points) == 1:
        return (inf, None, None), points
    mid = len(points) // 2
    border = points[mid][0]
    left, left_by_y = closest_in(points[:mid])
    right, right_by_y = closest_in(points[mid:])
    best = left if left[0] <= right[0] else right
    by_y = list(merge(left_by_y, right_by_y, key=height))       # both are sorted, so one pass is enough

    strip = []                                                  # points near the border, from bottom to top
    for p in by_y:
        if abs(p[0] - border) >= best[0]:
            continue
        for q in reversed(strip):
            if p[1] - q[1] >= best[0]:
                break
            d = dist(p, q)
            if d < best[0]:
                best = (d, q, p)
        strip.append(p)
    return best, by_y


def closest_pair(points):
    """Return (distance, a, b) for at least two points."""
    return closest_in(sorted(points))[0]


if __name__ == "__main__":
    points = [(8, 40), (16, 14), (28, 50), (34, 22), (43, 36), (54, 12), (57, 32), (68, 52), (74, 20), (80, 42)]
    distance, a, b = closest_pair(points)
    print(a, b, round(distance, 1))         # (57, 32) (43, 36) 14.6
