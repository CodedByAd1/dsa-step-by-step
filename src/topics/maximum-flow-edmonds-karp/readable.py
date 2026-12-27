from collections import deque


def max_flow(n, edges, source, sink):
    """Return how much can flow from source to sink.

    Nodes are numbered from 0. Each edge is (u, v, c): from u to v, with capacity c.
    """
    free = [[0] * n for _ in range(n)]         # free[u][v]: how much more can go from u to v
    for u, v, c in edges:
        free[u][v] += c

    total = 0
    while True:
        previous = {source: None}              # breadth-first search finds the shortest path
        queue = deque([source])
        while queue and sink not in previous:
            u = queue.popleft()
            for v in range(n):
                if v not in previous and free[u][v] > 0:
                    previous[v] = u
                    queue.append(v)
        if sink not in previous:
            return total

        path = []                              # its edges, from the sink back to the source
        v = sink
        while previous[v] is not None:
            path.append((previous[v], v))
            v = previous[v]
        amount = min(free[u][v] for u, v in path)
        for u, v in path:
            free[u][v] -= amount
            free[v][u] += amount               # this much can be taken back later
        total += amount


if __name__ == "__main__":
    edges = [(0, 1, 8), (0, 2, 5), (1, 2, 4), (1, 3, 3), (2, 3, 9)]
    print(max_flow(4, edges, 0, 3))            # 12
