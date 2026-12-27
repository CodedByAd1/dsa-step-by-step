from math import inf


def bellman_ford(n, edges, start):
    """Return the shortest distances from start, or None if there is a negative cycle.

    Nodes are numbered from 0. Each edge is (u, v, w): from u to v, of length w.
    """
    distance = [inf] * n
    distance[start] = 0
    for _ in range(n - 1):                     # a shortest path has at most n - 1 edges
        changed = False
        for u, v, w in edges:
            if distance[u] + w < distance[v]:
                distance[v] = distance[u] + w
                changed = True
        if not changed:
            return distance                    # nothing can change any more

    for u, v, w in edges:
        if distance[u] + w < distance[v]:
            return None                        # still shorter: a negative cycle
    return distance


if __name__ == "__main__":
    edges = [(0, 1, 6), (0, 2, 7), (2, 1, -3), (1, 3, 5)]
    print(bellman_ford(4, edges, 0))                        # [0, 4, 7, 9]
    print(bellman_ford(3, [(0, 1, 1), (1, 2, -3), (2, 0, 1)], 0))   # None
