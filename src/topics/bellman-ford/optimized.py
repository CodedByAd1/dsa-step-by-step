from collections import deque
from math import inf


def bellman_ford(n, edges, start):
    """Same result, but only nodes whose distance has changed are looked at again."""
    graph = [[] for _ in range(n)]
    for u, v, w in edges:
        graph[u].append((v, w))

    distance = [inf] * n
    length = [0] * n                           # how many edges the best path has
    distance[start] = 0
    queue = deque([start])
    waiting = [False] * n
    waiting[start] = True
    while queue:
        u = queue.popleft()
        waiting[u] = False
        for v, w in graph[u]:
            if distance[u] + w < distance[v]:
                distance[v] = distance[u] + w
                length[v] = length[u] + 1
                if length[v] >= n:
                    return None                # so long that a node comes twice: a negative cycle
                if not waiting[v]:
                    waiting[v] = True
                    queue.append(v)
    return distance


if __name__ == "__main__":
    edges = [(0, 1, 6), (0, 2, 7), (2, 1, -3), (1, 3, 5)]
    print(bellman_ford(4, edges, 0))                        # [0, 4, 7, 9]
    print(bellman_ford(3, [(0, 1, 1), (1, 2, -3), (2, 0, 1)], 0))   # None
