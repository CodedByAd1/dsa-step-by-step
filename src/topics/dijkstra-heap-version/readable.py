import heapq
from math import inf


def dijkstra(graph, start):
    """Return the shortest distance to every node, and the node before it.

    graph[u] is a list of (v, w): an edge from u to v of length w.
    """
    distance = {node: inf for node in graph}
    previous = {node: None for node in graph}
    distance[start] = 0
    heap = [(0, start)]
    finished = set()

    while heap:
        d, u = heapq.heappop(heap)   # the closest node not finished yet
        if u in finished:
            continue                 # an old entry, already improved
        finished.add(u)
        for v, w in graph[u]:
            if d + w < distance[v]:
                distance[v] = d + w
                previous[v] = u
                heapq.heappush(heap, (distance[v], v))
    return distance, previous


def path_to(previous, node):
    """Follow the previous nodes back to the start."""
    path = []
    while node is not None:
        path.append(node)
        node = previous[node]
    return path[::-1]


if __name__ == "__main__":
    graph = {
        "A": [("B", 7), ("C", 3)],
        "B": [("A", 7), ("D", 2)],
        "C": [("A", 3), ("D", 2)],
        "D": [("B", 2), ("C", 2)],
    }
    distance, previous = dijkstra(graph, "A")
    print(distance["B"])             # 7
    print(path_to(previous, "D"))    # ['A', 'C', 'D']
