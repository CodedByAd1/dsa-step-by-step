def cut_nodes_and_bridges(graph):
    """For edges that go both ways, with at most one edge between two nodes."""
    time = {}                        # when a node was visited
    low = {}                         # the earliest node it can get back to by another way
    cut_nodes = set()
    bridges = []

    def visit(u, came_from):
        time[u] = low[u] = len(time) + 1
        branches = 0
        for v in graph[u]:
            if v == came_from:
                continue
            if v in time:
                low[u] = min(low[u], time[v])
                continue
            branches += 1
            visit(v, u)
            low[u] = min(low[u], low[v])
            if low[v] > time[u]:     # v has no other way back
                bridges.append((u, v))
            if came_from is not None and low[v] >= time[u]:
                cut_nodes.add(u)
        if came_from is None and branches > 1:
            cut_nodes.add(u)         # the branches of the first node meet only there

    for u in graph:
        if u not in time:
            visit(u, None)
    return sorted(cut_nodes), bridges


if __name__ == "__main__":
    graph = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B", "D"], "D": ["C", "E"], "E": ["D"]}
    cut_nodes, bridges = cut_nodes_and_bridges(graph)
    print(cut_nodes)                 # ['C', 'D']
    print(bridges)                   # [('D', 'E'), ('C', 'D')]
