def euler_walk(n, edges):
    """Return a walk that uses every edge once, or None. Nodes are numbered from 0."""
    touching = [[] for _ in range(n)]          # the edges at each node, by their number
    for i, (a, b) in enumerate(edges):
        touching[a].append(i)
        touching[b].append(i)

    odd = [u for u in range(n) if len(touching[u]) % 2 == 1]
    if len(odd) > 2 or not edges:
        return None
    start = odd[0] if odd else edges[0][0]

    used = [False] * len(edges)
    stack = [start]                            # the walk that is not finished yet
    walk = []
    while stack:
        u = stack[-1]
        while touching[u] and used[touching[u][-1]]:
            touching[u].pop()                  # this edge was used from its other end
        if touching[u]:
            i = touching[u].pop()
            used[i] = True
            a, b = edges[i]
            stack.append(b if a == u else a)
        else:
            walk.append(stack.pop())           # no way on, so u is next from the back
    # Edges in a separate part were never reached.
    return walk[::-1] if len(walk) == len(edges) + 1 else None


if __name__ == "__main__":
    # A house: a square with a roof and both diagonals.
    house = [(0, 1), (0, 3), (0, 4), (1, 2), (1, 3), (1, 4), (2, 3), (3, 4)]
    print(euler_walk(5, house))                # [0, 4, 3, 2, 1, 3, 0, 1, 4]
    print(euler_walk(4, [(0, 1), (0, 2), (0, 3)]))   # None
