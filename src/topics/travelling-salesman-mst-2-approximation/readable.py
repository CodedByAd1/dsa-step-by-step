from math import dist


def spanning_tree(points):
    """Prim's algorithm. Returns the children of each point. Point 0 is the root."""
    n = len(points)
    children = [[] for _ in points]
    near = [0] * n                                  # the closest point of the tree
    outside = set(range(1, n))
    while outside:
        new = min(outside, key=lambda v: dist(points[v], points[near[v]]))
        outside.remove(new)
        children[near[new]].append(new)
        for v in outside:
            if dist(points[v], points[new]) < dist(points[v], points[near[v]]):
                near[v] = new
    return children


def short_tour(points):
    """The points in preorder of the tree. Less than twice as long as the shortest tour."""
    children = spanning_tree(points)
    tour, stack = [], [0]
    while stack:
        v = stack.pop()
        tour.append(v)
        stack.extend(reversed(children[v]))
    return tour


def tour_length(points, tour):
    return sum(dist(points[a], points[b]) for a, b in zip(tour, tour[1:] + tour[:1]))


if __name__ == "__main__":
    points = [(12, 14), (30, 50), (46, 24), (58, 38), (70, 8), (90, 34), (76, 54), (34, 30), (62, 20)]
    tour = short_tour(points)
    print(tour)                                     # [0, 7, 2, 8, 4, 3, 6, 5, 1]
    print(round(tour_length(points, tour), 1))      # 254.7
