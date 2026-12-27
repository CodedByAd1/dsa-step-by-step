"""Runs the programs about geometry on random inputs, and checks them against simple methods."""
import random
from itertools import combinations, permutations
from math import dist, isclose

from helpers import load

random.seed(5)
names = {
    "turn": "orientation-and-turning-direction", "two": "do-two-segments-intersect", "any": "any-intersection-shamos-hoey-sweep",
    "all": "all-intersections-bentley-ottmann-sweep", "over": "map-overlay", "voronoi": "voronoi-diagram", "delaunay": "delaunay-triangulation",
    "range": "orthogonal-range-searching", "place": "point-location", "inside": "point-in-polygon", "graham": "convex-hull-graham-scan",
    "jarvis": "convex-hull-jarvis-march", "quick": "convex-hull-quickhull", "pair": "closest-pair-of-points",
}
M = {k: load(v, "readable") for k, v in names.items()}
graham2, pair2 = load(names["graham"], "optimized"), load(names["pair"], "optimized")
turn = M["turn"].turn
meet = M["two"].intersect


def cloud(least, most):
    """Different points. On a coarse grid, many of them lie on one line."""
    step = random.choice((1, 20))
    n = random.randint(least, most)
    out = set()
    while len(out) < n:
        out.add((random.randint(0, 100 // step) * step, random.randint(0, 60 // step) * step))
    out = list(out)
    random.shuffle(out)
    return out


def share_a_point(a, b, c, d):
    """Do two lines meet? With fractions of the way along each, unlike the program."""
    cross = lambda p, q: p[0] * q[1] - p[1] * q[0]
    u, v, w = [(q[0] - p[0], q[1] - p[1]) for p, q in ((a, b), (c, d), (a, c))]
    n, s, t = cross(u, v), cross(w, v), cross(w, u)
    if n < 0:
        n, s, t = -n, -s, -t
    if n:
        return 0 <= s <= n and 0 <= t <= n
    k = 0 if u[0] else 1
    return cross(w, u) == 0 and max(min(a[k], b[k]), min(c[k], d[k])) <= min(max(a[k], b[k]), max(c[k], d[k]))


for _ in range(5000):
    small = [(random.randint(0, 5), random.randint(0, 5)) for _ in range(4)]
    if small[0] != small[1] and small[2] != small[3]:
        assert meet(*small) == share_a_point(*small), small
assert [M["turn"].direction((0, 0), (1, 0), p) for p in ((1, 1), (1, -1), (5, 0))] == ["left", "right", "straight on"]


def short_line():
    x, y = random.randint(0, 80), random.randint(0, 50)
    return (x, y), (x + random.randint(0, 20), y + random.randint(1, 10))


def free_lines(n):
    """No upright lines, no touching ends, and no three through one point."""
    while True:
        lines = [tuple(cloud(2, 2)) for _ in range(n)]
        if any(a[0] == b[0] for a, b in lines):
            continue
        points = []
        for s, t in combinations(lines, 2):
            if share_a_point(*s, *t):
                points.append(M["all"].crossing(s, t))
        if None not in points and len(set(points)) == len(points):
            return lines


for i in range(600):
    lines = [tuple(cloud(2, 2)) if i % 3 == 0 else short_line() for _ in range(random.randint(2, 9))]
    found = M["any"].find_any_crossing(lines)
    assert bool(found) == any(share_a_point(*s, *t) for s, t in combinations(lines, 2)), lines
    assert not found or share_a_point(*found[0], *found[1])
    lines = free_lines(random.randint(2, 7))
    found = M["all"].find_all_crossings(lines)
    assert sorted((a, b) for _, a, b in found) == [(a, b) for a, b in combinations(range(len(lines)), 2) if share_a_point(*lines[a], *lines[b])]
    assert found == sorted(found, key=lambda f: f[0][0])


def is_outline(corners):
    sides = list(zip(corners, corners[1:] + corners[:1]))
    n = len(sides)
    for i, j in combinations(range(n), 2):
        if j == i + 1 or (i == 0 and j == n - 1):
            a, b, c = (sides[i][0], sides[i][1], sides[j][1]) if j == i + 1 else (sides[j][0], sides[j][1], sides[i][1])
            if turn(a, b, c) == 0 and (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]) > 0:
                return False
        elif share_a_point(*sides[i], *sides[j]):
            return False
    return True


def outline(most):
    while True:
        corners = cloud(3, most)
        if is_outline(corners):
            return corners


def by_rays(corners, p):
    """Is p inside? Counts crossings with a slanted line to a place far away, that no corner lies on."""
    far = (100003, 90017 + p[1])
    return sum(share_a_point(p, far, a, b) for a, b in zip(corners, corners[1:] + corners[:1])) % 2 == 1


for _ in range(1500):
    corners = outline(7)
    p = (random.randint(0, 10) * 10, random.randint(0, 6) * 10)
    border = any(isclose(dist(a, p) + dist(p, b), dist(a, b), abs_tol=1e-9) for a, b in zip(corners, corners[1:] + corners[:1]))
    assert M["inside"].is_inside(corners, p) == (border or by_rays(corners, p)), (corners, p)

count = 0
while count < 250:
    shapes = [outline(6), outline(6)]
    sides = [list(zip(s, s[1:] + s[:1])) for s in shapes]
    if any(turn(a, b, p) == 0 for k in (0, 1) for a, b in sides[k] for p in shapes[1 - k]):
        continue
    count += 1
    size = {(True, False): 0, (False, True): 0, (True, True): 0}
    regions = M["over"].overlay(*shapes)
    for way, *kinds in regions:
        size[tuple(kinds)] += float(M["over"].area(way))
    if not any(share_a_point(*s, *t) for s in sides[0] for t in sides[1]):      # one shape may be a hole
        for k in (0, 1):
            if M["over"].is_inside(shapes[1 - k], shapes[k][0]):
                size[(k == 1, k == 0)] -= abs(M["over"].area(shapes[k]))
    for k in (0, 1):
        both = size[(True, True)] + size[(k == 0, k == 1)]
        assert isclose(both, abs(M["over"].area(shapes[k])), abs_tol=1e-6), shapes
    # the shared part, measured with small squares
    spots = [(x + 0.513, y + 0.517) for x in range(100) for y in range(60)] if count < 40 else []
    if spots:
        shared = sum(M["over"].is_inside(shapes[0], p) and M["over"].is_inside(shapes[1], p) for p in spots)
        assert abs(shared - size[(True, True)]) < 45, (shared, size, shapes)

for _ in range(300):
    points = cloud(2, 12)
    cells = M["voronoi"].voronoi(points, 100, 60)
    assert isclose(sum(M["over"].area(c) for c in cells), 6000)
    for _ in range(20):
        p = (random.random() * 100, random.random() * 60)
        near = min(range(len(points)), key=lambda i: dist(points[i], p))
        assert M["over"].is_inside(cells[near], p) or min(dist(points[i], p) for i in range(len(points)) if i != near) - dist(points[near], p) < 1e-6

    # hulls: a point is a corner if it is not in a triangle or on a line of others
    points = cloud(3, 9)

    def covered(p):
        rest = [q for q in points if q != p]
        if any(isclose(dist(a, p) + dist(p, b), dist(a, b), abs_tol=1e-9) for a, b in combinations(rest, 2)):
            return True
        return any(turn(a, b, p) > 0 and turn(b, c, p) > 0 and turn(c, a, p) > 0 for a, b, c in permutations(rest, 3))

    corners = {p for p in points if not covered(p)}
    for hull in (M["graham"].convex_hull(points), graham2.convex_hull(points), M["jarvis"].convex_hull(points), M["quick"].convex_hull(points)[::-1]):
        assert set(hull) == corners and len(hull) == len(corners), (points, hull)
        assert len(hull) < 3 or all(turn(hull[i - 2], hull[i - 1], hull[i]) > 0 for i in range(len(hull)))

    if len(corners) > 2:
        triangles = M["delaunay"].triangulate(points)
        assert isclose(sum(M["over"].area(list(t)) for t in triangles), M["over"].area(graham2.convex_hull(points)))
        assert not any(M["delaunay"].in_circle(*t, p) for t in triangles for p in points)

    points = [(random.randint(0, 50), random.randint(0, 30)) for _ in range(random.randint(2, 40))]
    best = min(dist(a, b) for a, b in combinations(points, 2))
    for module in (M["pair"], pair2):
        d, a, b = module.closest_pair(points)
        assert d == best == dist(a, b)

    points = cloud(1, 20)
    low = (random.randint(0, 90), random.randint(0, 50))
    high = (low[0] + random.randint(0, 60), low[1] + random.randint(0, 40))
    want = sorted(p for p in points if low[0] <= p[0] <= high[0] and low[1] <= p[1] <= high[1])
    assert sorted(M["range"].find(M["range"].build(points), (low, high))) == want

    # a map: lines that meet only at ends
    ends, lines = cloud(5, 8), []
    for _ in range(40):
        s = tuple(random.sample(ends, 2)) if random.random() < 0.6 else tuple(cloud(2, 2))
        s = tuple(sorted(s))
        fine = s[0][0] != s[1][0]
        for t in lines:
            if share_a_point(*s, *t):
                turns = turn(*s, t[0]), turn(*s, t[1]), turn(*t, s[0]), turn(*t, s[1])
                fine = fine and set(s) & set(t) and turns.count(0) == 2
        if fine and len(lines) < 10:
            lines.append(s)
    if not lines:
        continue
    city = M["place"].Map(lines)
    for _ in range(10):
        x, y = random.randint(0, 100) + 0.5, random.randint(0, 60)
        heights = sorted((M["place"].height_at(s, x), s) for s in lines if s[0][0] < x < s[1][0])
        below = [s for h, s in heights if h <= y]
        above = [s for h, s in heights if h >= y]
        assert city.locate((x, y)) == (below[-1] if below else None, above[0] if above else None)

print("geometry ok")
