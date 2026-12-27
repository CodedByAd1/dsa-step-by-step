from math import inf


def max_flow(n, edges, source, sink):
    """Return how much can flow from source to sink.

    Nodes are numbered from 0. Each edge is (u, v, c): from u to v, with capacity c.
    """
    free = [[0] * n for _ in range(n)]         # free[u][v]: how much more can go from u to v
    for u, v, c in edges:
        free[u][v] += c

    def send(u, amount, marked):
        """Send up to `amount` from u to the sink along one path. Return how much arrived."""
        if u == sink:
            return amount
        marked.add(u)
        for v in range(n):
            if v not in marked and free[u][v] > 0:
                sent = send(v, min(amount, free[u][v]), marked)
                if sent:
                    free[u][v] -= sent
                    free[v][u] += sent         # this much can be taken back later
                    return sent
        return 0

    total = 0
    while True:
        sent = send(source, inf, set())
        if sent == 0:
            return total
        total += sent


if __name__ == "__main__":
    edges = [(0, 1, 8), (0, 2, 5), (1, 2, 4), (1, 3, 3), (2, 3, 9)]
    print(max_flow(4, edges, 0, 3))            # 12
