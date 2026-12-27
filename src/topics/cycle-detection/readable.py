def has_cycle(graph):
    """For edges that go both ways, with at most one edge between two nodes."""
    marked = set()

    def visit(u, came_from):
        marked.add(u)
        for v in graph[u]:
            if v == came_from:
                continue             # that is only the edge we came by
            if v in marked or visit(v, u):
                return True
        return False

    return any(visit(u, None) for u in graph if u not in marked)


def has_directed_cycle(graph):
    """For edges that go one way."""
    marked = set()
    path = set()                     # nodes between the start of the search and here

    def visit(u):
        marked.add(u)
        path.add(u)
        for v in graph[u]:
            if v in path or (v not in marked and visit(v)):
                return True
        path.remove(u)
        return False

    return any(visit(u) for u in graph if u not in marked)


if __name__ == "__main__":
    print(has_cycle({"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}))     # True
    print(has_cycle({"A": ["B", "C"], "B": ["A"], "C": ["A"]}))               # False
    print(has_directed_cycle({"A": ["B", "C"], "B": ["C"], "C": []}))         # False
    print(has_directed_cycle({"A": ["B"], "B": ["C"], "C": ["A"]}))           # True
