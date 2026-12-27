from collections import deque


def two_colours(graph):
    """Give every node the colour 0 or 1, or return None if two colours are not enough."""
    colour = {}
    for s in graph:                  # the graph may have several parts
        if s in colour:
            continue
        colour[s] = 0
        queue = deque([s])
        while queue:
            u = queue.popleft()
            for v in graph[u]:
                if v not in colour:
                    colour[v] = 1 - colour[u]
                    queue.append(v)
                elif colour[v] == colour[u]:
                    return None      # an edge between two nodes of one colour
    return colour


if __name__ == "__main__":
    square = {"A": ["B", "D"], "B": ["A", "C"], "C": ["B", "D"], "D": ["A", "C"]}
    triangle = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}
    print(two_colours(square))       # {'A': 0, 'B': 1, 'D': 1, 'C': 0}
    print(two_colours(triangle))     # None
