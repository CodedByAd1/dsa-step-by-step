from collections import deque


def bfs(graph, start):
    """Return the fewest steps from start to every node that can be reached."""
    steps = {start: 0}               # a node with a number is marked
    queue = deque([start])
    while queue:
        u = queue.popleft()
        for v in graph[u]:
            if v not in steps:
                steps[v] = steps[u] + 1
                queue.append(v)
    return steps


if __name__ == "__main__":
    graph = {
        "A": ["B", "C"],
        "B": ["A", "D"],
        "C": ["A", "D"],
        "D": ["B", "C", "E"],
        "E": ["D"],
    }
    print(bfs(graph, "A"))           # {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 3}
