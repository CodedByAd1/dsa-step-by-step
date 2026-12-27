def kruskal(n, edges):
    """Return the edges of a minimum spanning tree and their total length.

    Nodes are numbered from 0. Each edge is (u, v, w): between u and v, of length w.
    """
    parent = list(range(n))                    # every node is a group of its own

    def find(u):
        """Return the node that stands for the group of u."""
        while parent[u] != u:
            parent[u] = parent[parent[u]]      # shorten the way for the next time
            u = parent[u]
        return u

    tree = []
    total = 0
    for u, v, w in sorted(edges, key=lambda edge: edge[2]):
        a, b = find(u), find(v)
        if a == b:
            continue                           # same group: it would close a cycle
        parent[a] = b                          # join the two groups
        tree.append((u, v))
        total += w
    return tree, total


if __name__ == "__main__":
    edges = [(0, 1, 7), (0, 2, 3), (1, 2, 4), (1, 3, 2), (2, 3, 6)]
    tree, total = kruskal(4, edges)
    print(tree)                      # [(1, 3), (0, 2), (1, 2)]
    print(total)                     # 9
