import heapq


def prim(graph, start):
    """Return the edges of a minimum spanning tree and their total length.

    graph[u] is a list of (v, w): an edge between u and v of length w.
    """
    inside = {start}
    heap = [(w, start, v) for v, w in graph[start]]
    heapq.heapify(heap)
    tree = []
    total = 0
    while heap:
        w, u, v = heapq.heappop(heap)          # the shortest edge
        if v in inside:
            continue                           # it would close a cycle
        inside.add(v)
        tree.append((u, v))
        total += w
        for x, length in graph[v]:
            if x not in inside:
                heapq.heappush(heap, (length, v, x))
    return tree, total


if __name__ == "__main__":
    graph = {
        "A": [("B", 7), ("C", 3)],
        "B": [("A", 7), ("C", 4), ("D", 2)],
        "C": [("A", 3), ("B", 4), ("D", 6)],
        "D": [("B", 2), ("C", 6)],
    }
    tree, total = prim(graph, "A")
    print(tree)                      # [('A', 'C'), ('C', 'B'), ('B', 'D')]
    print(total)                     # 9
