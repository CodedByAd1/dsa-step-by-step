def boruvka(n, edges):
    """Return the edges of a minimum spanning tree and their total length.

    Nodes are numbered from 0. Each edge is (u, v, w): between u and v, of length w.
    """
    group = list(range(n))                     # every node is a group of its own
    tree = []
    total = 0
    while True:
        shortest = {}                          # for each group, its shortest edge that leads out
        for i, (u, v, w) in enumerate(edges):
            if group[u] == group[v]:
                continue
            for g in (group[u], group[v]):
                # Edges of equal length are told apart by their number. Otherwise a cycle could close.
                if g not in shortest or (w, i) < shortest[g]:
                    shortest[g] = (w, i)
        if not shortest:
            return tree, total

        for w, i in shortest.values():
            u, v, _ = edges[i]
            old, new = group[u], group[v]
            if old == new:
                continue                       # both groups chose this edge
            group = [new if g == old else g for g in group]
            tree.append((u, v))
            total += w


if __name__ == "__main__":
    edges = [(0, 1, 7), (0, 2, 3), (1, 2, 4), (1, 3, 2), (2, 3, 6)]
    tree, total = boruvka(4, edges)
    print(sorted(tree))              # [(0, 2), (1, 2), (1, 3)]
    print(total)                     # 9
