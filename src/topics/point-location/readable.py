from bisect import bisect_left, bisect_right


def turn(a, b, c):
    """Above 0 if c lies left of the line from a to b, below 0 if it lies right of it."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def height_at(line, x):
    (x1, y1), (x2, y2) = line
    return y1 + (y2 - y1) * (x - x1) / (x2 - x1)


class Map:
    """Lines that do not cross. They may meet at their ends."""

    def __init__(self, lines):
        lines = [tuple(sorted(line)) for line in lines]             # each from left to right
        self.borders = sorted({x for line in lines for x, _ in line})
        self.strips = []
        for left, right in zip(self.borders, self.borders[1:]):
            inside = [s for s in lines if s[0][0] <= left and right <= s[1][0]]
            inside.sort(key=lambda s: height_at(s, (left + right) / 2))     # from bottom to top
            self.strips.append(inside)

    def locate(self, p):
        """Return the lines just below and just above p. None means that there is no such line."""
        if not self.borders[0] <= p[0] <= self.borders[-1]:
            return None, None                                       # outside of the map
        k = min(bisect_right(self.borders, p[0]) - 1, len(self.strips) - 1)
        strip = self.strips[k]
        i = bisect_left(strip, True, key=lambda s: turn(*s, p) <= 0)        # lines below p come first
        if i < len(strip) and turn(*strip[i], p) == 0:
            return strip[i], strip[i]                               # p lies exactly on this line
        below = strip[i - 1] if i > 0 else None
        above = strip[i] if i < len(strip) else None
        return below, above


if __name__ == "__main__":
    a, b, c, d, e, f, g = (8, 30), (34, 52), (78, 54), (94, 28), (62, 6), (24, 8), (46, 30)
    city = Map([(a, b), (b, c), (c, d), (d, e), (e, f), (f, a), (f, g), (g, b), (g, d)])
    print(city.locate((64, 40)))        # (((46, 30), (94, 28)), ((34, 52), (78, 54)))
