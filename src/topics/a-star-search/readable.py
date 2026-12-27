import heapq
from math import dist, inf


def a_star(graph, place, start, goal):
    """Return the length of a shortest path and the path itself, or None.

    graph[u] is a list of (v, w). place[u] is the point (x, y) where u lies.
    No edge may be shorter than the straight line between its ends.
    """
    def estimate(u):
        return dist(place[u], place[goal])     # the straight line to the goal

    distance = {u: inf for u in graph}
    previous = {start: None}
    distance[start] = 0
    heap = [(estimate(start), start)]
    finished = set()
    while heap:
        _, u = heapq.heappop(heap)             # smallest distance + estimate
        if u == goal:
            path = []
            while u is not None:
                path.append(u)
                u = previous[u]
            return distance[goal], path[::-1]
        if u in finished:
            continue
        finished.add(u)
        for v, w in graph[u]:
            if distance[u] + w < distance[v]:
                distance[v] = distance[u] + w
                previous[v] = u
                heapq.heappush(heap, (distance[v] + estimate(v), v))
    return None


if __name__ == "__main__":
    place = {"A": (0, 0), "B": (3, 4), "C": (6, 0), "D": (9, 4)}
    graph = {
        "A": [("B", 5), ("C", 7)],
        "B": [("A", 5), ("D", 8)],
        "C": [("A", 7), ("D", 5)],
        "D": [("B", 8), ("C", 5)],
    }
    print(a_star(graph, place, "A", "D"))      # (12, ['A', 'C', 'D'])
