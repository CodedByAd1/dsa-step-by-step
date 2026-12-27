def strong_components(graph):
    """Return lists of nodes. Inside each list, every node can reach every other one."""
    time = {}                        # when a node was visited
    low = {}                         # the earliest node on the stack that it can get back to
    stack = []
    on_stack = set()
    components = []

    def visit(u):
        time[u] = low[u] = len(time) + 1
        stack.append(u)
        on_stack.add(u)
        for v in graph[u]:
            if v not in time:
                visit(v)
                low[u] = min(low[u], low[v])
            elif v in on_stack:
                low[u] = min(low[u], time[v])
        if low[u] == time[u]:        # u cannot get back any further, so it closes a component
            component = []
            while not component or component[-1] != u:
                component.append(stack.pop())
                on_stack.remove(component[-1])
            components.append(component)

    for u in graph:
        if u not in time:
            visit(u)
    return components


if __name__ == "__main__":
    graph = {"A": ["B"], "B": ["C"], "C": ["A", "D"], "D": ["E"], "E": ["D"]}
    print(strong_components(graph))            # [['E', 'D'], ['C', 'B', 'A']]
