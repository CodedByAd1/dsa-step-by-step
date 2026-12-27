from functools import lru_cache
from math import dist


def spanning_tree(points):
    """Prim's algorithm. Returns the roads of the shortest tree."""
    near = {v: 0 for v in range(1, len(points))}    # the closest point of the tree
    roads = []
    while near:
        new = min(near, key=lambda v: dist(points[v], points[near[v]]))
        roads.append((near.pop(new), new))
        for v in near:
            if dist(points[v], points[new]) < dist(points[v], points[near[v]]):
                near[v] = new
    return roads


def shortest_pairs(points, odd):
    """Join all odd towns in pairs. Tries everything, so use it for about 20 odd towns at most."""
    @lru_cache(None)
    def best(left):
        if not left:
            return 0, ()
        a, *others = left
        ways = []
        for b in others:
            length, pairs = best(tuple(v for v in others if v != b))
            ways.append((length + dist(points[a], points[b]), ((a, b),) + pairs))
        return min(ways)

    return best(tuple(odd))[1]


def walk_all_roads(roads, n):
    """Hierholzer's algorithm: use every road exactly once and come back."""
    at = [[] for _ in range(n)]
    for i, (a, b) in enumerate(roads):
        at[a].append((b, i))
        at[b].append((a, i))
    used, stack, walk = set(), [0], []
    while stack:
        while at[stack[-1]] and at[stack[-1]][-1][1] in used:
            at[stack[-1]].pop()
        if at[stack[-1]]:
            town, i = at[stack[-1]].pop()
            used.add(i)
            stack.append(town)
        else:
            walk.append(stack.pop())
    return walk


def christofides(points):
    """A tour that is less than 1.5 times as long as the shortest one."""
    n = len(points)
    roads = spanning_tree(points)
    ends = [town for road in roads for town in road]
    odd = [v for v in range(n) if ends.count(v) % 2 == 1]
    walk = walk_all_roads(roads + list(shortest_pairs(points, odd)), n)
    return list(dict.fromkeys(walk))                # keep only the first visit of each town


def tour_length(points, tour):
    return sum(dist(points[a], points[b]) for a, b in zip(tour, tour[1:] + tour[:1]))


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    tour = christofides(points)
    print(tour)                                     # [0, 7, 2, 8, 4, 5, 6, 3, 1]
    print(round(tour_length(points, tour), 1))      # 223.5
