from math import inf


def dijkstra(graph, start):
    """Return the shortest distance to every node, and the node before it.

    graph[u] is a list of (v, w): an edge from u to v of length w.
    """
    distance = {node: inf for node in graph}
    previous = {node: None for node in graph}
    distance[start] = 0
    open_nodes = list(graph)

    while open_nodes:
        u = min(open_nodes, key=distance.get)  # look at every open node, take the closest
        if distance[u] == inf:
            break                              # the others cannot be reached
        open_nodes.remove(u)
        for v, w in graph[u]:
            if distance[u] + w < distance[v]:
                distance[v] = distance[u] + w
                previous[v] = u
    return distance, previous


if __name__ == "__main__":
    graph = {
        "A": [("B", 7), ("C", 3)],
        "B": [("A", 7), ("D", 2)],
        "C": [("A", 3), ("D", 2)],
        "D": [("B", 2), ("C", 2)],
    }
    distance, previous = dijkstra(graph, "A")
    print(distance)                  # {'A': 0, 'B': 7, 'C': 3, 'D': 5}
    print(previous["D"])             # C
