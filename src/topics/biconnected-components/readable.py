def biconnected_components(graph):
    """Return lists of edges. For edges that go both ways, at most one between two nodes."""
    time = {}
    low = {}
    stack = []                       # edges that have no component yet
    components = []

    def visit(u, came_from):
        time[u] = low[u] = len(time) + 1
        for v in graph[u]:
            if v == came_from:
                continue
            if v not in time:
                stack.append((u, v))
                visit(v, u)
                low[u] = min(low[u], low[v])
                if low[v] >= time[u]:          # nothing behind v gets back past u
                    cut = stack.index((u, v))
                    components.append(stack[cut:])
                    del stack[cut:]
            elif time[v] < time[u]:            # each edge is put on the stack only once
                stack.append((u, v))
                low[u] = min(low[u], time[v])

    for u in graph:
        if u not in time:
            visit(u, None)
    return components


if __name__ == "__main__":
    graph = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B", "D"], "D": ["C"]}
    for component in biconnected_components(graph):
        print(component)
    # [('C', 'D')]
    # [('A', 'B'), ('B', 'C'), ('C', 'A')]
