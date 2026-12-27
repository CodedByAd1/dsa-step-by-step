from itertools import combinations
from math import dist


def closest_in(points):
    """Return (distance, a, b). The points are sorted by x."""
    if len(points) <= 3:
        return min((dist(a, b), a, b) for a, b in combinations(points, 2))
    mid = len(points) // 2
    border = points[mid][0]
    best = min(closest_in(points[:mid]), closest_in(points[mid:]))

    # a closer pair needs one point on each side, both near the border
    strip = [p for p in points if abs(p[0] - border) < best[0]]
    strip.sort(key=lambda p: p[1])          # from bottom to top
    for i, a in enumerate(strip):
        for j in range(i + 1, len(strip)):
            b = strip[j]
            if b[1] - a[1] >= best[0]:
                break                       # all others are even higher
            best = min(best, (dist(a, b), a, b))
    return best


def closest_pair(points):
    """Return (distance, a, b) for at least two points."""
    return closest_in(sorted(points))


if __name__ == "__main__":
    points = [(8, 40), (16, 14), (28, 50), (34, 22), (43, 36), (54, 12), (57, 32), (68, 52), (74, 20), (80, 42)]
    distance, a, b = closest_pair(points)
    print(a, b, round(distance, 1))         # (57, 32) (43, 36) 14.6
