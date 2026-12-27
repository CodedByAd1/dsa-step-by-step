"""Expects free lines: none upright, none that only touch, and no three through one point."""
from bisect import bisect_left
from fractions import Fraction
from heapq import heapify, heappop, heappush


def turn(a, b, c):
    """Above 0 if c lies left of the line from a to b, below 0 if it lies right of it."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def crossing(s, t):
    """Where two lines cross, as exact fractions, or None."""
    (a, b), (c, d) = s, t
    if turn(a, b, c) * turn(a, b, d) >= 0 or turn(c, d, a) * turn(c, d, b) >= 0:
        return None
    part = Fraction(turn(c, d, a), turn(c, d, a) - turn(c, d, b))       # how much of the way from a to b
    return a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part


def find_all_crossings(lines):
    """Return ((x, y), i, j) for all lines i and j that cross, from left to right."""
    lines = [tuple(sorted(line)) for line in lines]                     # each from left to right
    stops = [(line[0][0], "begins", i, i) for i, line in enumerate(lines)]
    stops += [(line[1][0], "ends", i, i) for i, line in enumerate(lines)]
    heapify(stops)
    active = []                                                         # lines from bottom to top
    checked = set()
    found = []

    def check(k):
        """Check the lines at the places k and k + 1. A crossing becomes a stop."""
        if k < 0 or k + 1 >= len(active):
            return
        i, j = sorted(active[k:k + 2])
        if (i, j) not in checked:
            checked.add((i, j))
            point = crossing(lines[i], lines[j])
            if point:
                heappush(stops, (point[0], "cross", i, j))

    while stops:
        _, what, i, j = heappop(stops)
        if what == "begins":
            start = lines[i][0]
            k = bisect_left(active, True, key=lambda n: turn(*lines[n], start) <= 0)
            active.insert(k, i)
            check(k - 1)
            check(k)
        elif what == "ends":
            k = active.index(i)
            del active[k]
            check(k - 1)
        else:
            found.append((crossing(lines[i], lines[j]), i, j))
            k = min(active.index(i), active.index(j))
            active[k], active[k + 1] = active[k + 1], active[k]         # they change places
            check(k - 1)
            check(k + 1)
    return found


if __name__ == "__main__":
    lines = [((6, 12), (70, 46)), ((12, 50), (56, 14)), ((26, 6), (92, 20)), ((48, 52), (88, 30)), ((62, 10), (94, 44))]
    for (x, y), i, j in find_all_crossings(lines):
        print(f"{'ABCDE'[i]}{'ABCDE'[j]}: {float(x):.1f} {float(y):.1f}")     # AB: 37.8 28.9 and three more
