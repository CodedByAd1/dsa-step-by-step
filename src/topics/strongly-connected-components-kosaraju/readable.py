def strong_components(graph):
    """Return lists of nodes. Inside each list, every node can reach every other one."""
    marked = set()
    finished = []

    def first_search(u):
        marked.add(u)
        for v in graph[u]:
            if v not in marked:
                first_search(v)
        finished.append(u)

    for u in graph:
        if u not in marked:
            first_search(u)

    turned = {u: [] for u in graph}            # the same graph with all edges turned round
    for u in graph:
        for v in graph[u]:
            turned[v].append(u)

    done = set()

    def second_search(u, component):
        done.add(u)
        component.append(u)
        for v in turned[u]:
            if v not in done:
                second_search(v, component)

    components = []
    for u in reversed(finished):               # the last finished node first
        if u not in done:
            components.append([])
            second_search(u, components[-1])
    return components


if __name__ == "__main__":
    graph = {"A": ["B"], "B": ["C"], "C": ["A", "D"], "D": ["E"], "E": ["D"]}
    print(strong_components(graph))            # [['A', 'C', 'B'], ['D', 'E']]
