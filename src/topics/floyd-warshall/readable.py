from math import inf


def floyd_warshall(n, edges):
    """Return the shortest distances between all nodes, or None if there is a negative cycle.

    Nodes are numbered from 0. Each edge is (u, v, w): from u to v, of length w.
    """
    distance = [[0 if i == j else inf for j in range(n)] for i in range(n)]
    for u, v, w in edges:
        distance[u][v] = min(distance[u][v], w)

    for k in range(n):                         # paths may now stop at k
        for i in range(n):
            for j in range(n):
                through = distance[i][k] + distance[k][j]
                if through < distance[i][j]:
                    distance[i][j] = through
        if any(distance[i][i] < 0 for i in range(n)):
            return None                        # a way back to itself that is less than 0
    return distance


if __name__ == "__main__":
    edges = [(0, 1, 3), (1, 2, -1), (0, 2, 5), (2, 3, 2), (3, 0, 4)]
    for row in floyd_warshall(4, edges):
        print(*row)
    # 0 3 2 4
    # 5 0 -1 1
    # 6 9 0 2
    # 4 7 6 0
