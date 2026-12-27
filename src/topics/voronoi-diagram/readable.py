from math import dist


def cut_off(cell, p, q):
    """Keep the part of the cell that is nearer to p than to q."""
    middle = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)

    def beyond(c):
        """Above 0 if c is nearer to q."""
        return (c[0] - middle[0]) * (q[0] - p[0]) + (c[1] - middle[1]) * (q[1] - p[1])

    kept = []
    for a, b in zip(cell, cell[1:] + cell[:1]):         # every side of the cell
        s, t = beyond(a), beyond(b)
        if s <= 0:
            kept.append(a)
        if s * t < 0:                                   # the middle line crosses this side
            part = s / (s - t)
            kept.append((a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part))
    return kept


def voronoi(points, width, height):
    """Return the corners of the area of each point, on a map of this size."""
    cells = []
    for p in points:
        cell = [(0, 0), (width, 0), (width, height), (0, height)]
        for q in sorted(points, key=lambda q: dist(p, q)):
            if q == p:
                continue
            if dist(p, q) / 2 >= max(dist(p, corner) for corner in cell):
                break                                   # too far away to cut off anything
            cell = cut_off(cell, p, q)
        cells.append(cell)
    return cells


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    for x, y in voronoi(points, 100, 60)[0]:            # the area of the first point
        print(f"{x:.1f} {y:.1f}")                       # 0.0 0.0, then 34.6 0.0 and three more
