from bisect import bisect_left


def turn(a, b, c):
    """Above 0 if c lies left of the line from a to b, below 0 if it lies right of it."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def on(line, p):
    (x1, y1), (x2, y2) = line
    return turn(*line, p) == 0 and min(x1, x2) <= p[0] <= max(x1, x2) and min(y1, y2) <= p[1] <= max(y1, y2)


def meet(s, t):
    """Do two lines share a point?"""
    if turn(*s, t[0]) * turn(*s, t[1]) < 0 and turn(*t, s[0]) * turn(*t, s[1]) < 0:
        return True
    return on(s, t[0]) or on(s, t[1]) or on(t, s[0]) or on(t, s[1])


def height_over(line, p):
    """Above 0 if p lies above the line. Lines go from left to right."""
    a, b = line
    return p[1] - a[1] if a[0] == b[0] else turn(a, b, p)


def find_any_crossing(lines):
    """Return two lines that meet, or None."""
    lines = [tuple(sorted(line)) for line in lines]         # each from left to right
    stops = []
    for i, (left, right) in enumerate(lines):
        stops.append((left[0], 0, left[1], i))              # 0: a line begins. At the same x, this comes first
        stops.append((right[0], 1, right[1], i))            # 1: a line ends
    active = []                                             # lines under the sweep line, from bottom to top
    for _, ends, _, i in sorted(stops):
        if ends:
            k = active.index(i)
            del active[k]
            pairs = [(active[k - 1], active[k])] if 0 < k < len(active) else []
        else:
            start = lines[i][0]
            k = bisect_left(active, True, key=lambda j: height_over(lines[j], start) <= 0)
            pairs = [(i, j) for j in active[max(0, k - 1):k + 1]]       # the lines below and above
            active.insert(k, i)
        for a, b in pairs:
            if meet(lines[a], lines[b]):
                return lines[a], lines[b]
    return None


if __name__ == "__main__":
    lines = [((6, 46), (44, 52)), ((14, 12), (50, 24)), ((22, 34), (62, 38)), ((34, 6), (76, 12)), ((56, 22), (90, 50)), ((66, 48), (94, 26))]
    print(find_any_crossing(lines))         # (((66, 48), (94, 26)), ((56, 22), (90, 50)))
