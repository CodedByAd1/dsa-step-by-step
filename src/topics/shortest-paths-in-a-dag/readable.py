from math import inf


def topological_order(graph):
    order = []
    marked = set()

    def visit(u):
        marked.add(u)
        for v, w in graph[u]:
            if v not in marked:
                visit(v)
        order.append(u)

    for u in graph:
        if u not in marked:
            visit(u)
    return order[::-1]


def shortest_paths(graph, start):
    """graph[u] is a list of (v, w): an edge from u to v of length w. No cycles allowed.

    Lengths may be negative.
    """
    distance = {u: inf for u in graph}
    distance[start] = 0
    for u in topological_order(graph):         # every edge into u was used before u has its turn
        for v, w in graph[u]:
            if distance[u] + w < distance[v]:
                distance[v] = distance[u] + w
    return distance


if __name__ == "__main__":
    graph = {
        "A": [("B", 4), ("C", 2)],
        "B": [("D", -3)],
        "C": [("D", 1)],
        "D": [],
    }
    print(shortest_paths(graph, "A"))          # {'A': 0, 'B': 4, 'C': 2, 'D': 1}
