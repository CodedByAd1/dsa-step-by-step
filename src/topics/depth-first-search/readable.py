def dfs(graph, start):
    """Return the nodes in the order in which the search visits them."""
    order = []
    marked = set()

    def visit(u):
        marked.add(u)
        order.append(u)
        for v in graph[u]:
            if v not in marked:
                visit(v)

    visit(start)
    return order


if __name__ == "__main__":
    graph = {
        "A": ["B", "C"],
        "B": ["A", "D"],
        "C": ["A", "D"],
        "D": ["B", "C", "E"],
        "E": ["D"],
    }
    print(dfs(graph, "A"))           # ['A', 'B', 'D', 'C', 'E']
