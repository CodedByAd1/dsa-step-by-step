def topological_sort(graph):
    """Return the nodes so that every edge goes to a later node, or None if there is a cycle."""
    order = []
    marked = set()
    path = set()                     # nodes that are begun but not placed yet

    def visit(u):
        marked.add(u)
        path.add(u)
        for v in graph[u]:
            if v in path or (v not in marked and not visit(v)):
                return False         # a cycle has no first node
        path.remove(u)
        order.append(u)              # everything after u is placed already
        return True

    for u in graph:
        if u not in marked and not visit(u):
            return None
    return order[::-1]               # nodes were placed from the back


if __name__ == "__main__":
    print(topological_sort({"A": ["C"], "B": ["C"], "C": ["D"], "D": []}))   # ['B', 'A', 'C', 'D']
    print(topological_sort({"A": ["B"], "B": ["A"]}))                        # None
