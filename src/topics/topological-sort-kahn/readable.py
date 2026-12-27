from collections import deque


def topological_sort(graph):
    """Return the nodes so that every edge goes to a later node, or None if there is a cycle."""
    incoming = {u: 0 for u in graph}
    for u in graph:
        for v in graph[u]:
            incoming[v] += 1

    queue = deque(u for u in graph if incoming[u] == 0)
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            incoming[v] -= 1
            if incoming[v] == 0:     # nothing has to come before v any more
                queue.append(v)
    return order if len(order) == len(graph) else None


if __name__ == "__main__":
    print(topological_sort({"A": ["C"], "B": ["C"], "C": ["D"], "D": []}))   # ['A', 'B', 'C', 'D']
    print(topological_sort({"A": ["B"], "B": ["A"]}))                        # None
