import heapq
from math import inf


def heights(n, edges):
    """Bellman-Ford from an extra node that has an edge of length 0 to every node."""
    height = [0] * n
    for _ in range(n):
        changed = False
        for u, v, w in edges:
            if height[u] + w < height[v]:
                height[v] = height[u] + w
                changed = True
        if not changed:
            return height
    return None                                # the heights never settle: a negative cycle


def dijkstra(graph, start):
    distance = [inf] * len(graph)
    distance[start] = 0
    heap = [(0, start)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > distance[u]:
            continue
        for v, w in graph[u]:
            if d + w < distance[v]:
                distance[v] = d + w
                heapq.heappush(heap, (distance[v], v))
    return distance


def johnson(n, edges):
    """Return the shortest distances between all nodes, or None if there is a negative cycle."""
    height = heights(n, edges)
    if height is None:
        return None
    graph = [[] for _ in range(n)]
    for u, v, w in edges:
        graph[u].append((v, w + height[u] - height[v]))     # never negative

    table = []
    for u in range(n):
        distance = dijkstra(graph, u)
        table.append([distance[v] - height[u] + height[v] for v in range(n)])   # real lengths again
    return table


if __name__ == "__main__":
    edges = [(0, 1, 3), (1, 2, -1), (0, 2, 5), (2, 3, 2), (3, 0, 4)]
    for row in johnson(4, edges):
        print(*row)
    # 0 3 2 4
    # 5 0 -1 1
    # 6 9 0 2
    # 4 7 6 0
