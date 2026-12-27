def components(graph):
    """Give every node the number of its component. The first component is 1."""
    number = {}
    count = 0
    for s in graph:
        if s in number:
            continue
        count += 1                   # s lies in a part we have not seen
        number[s] = count
        stack = [s]
        while stack:
            u = stack.pop()
            for v in graph[u]:
                if v not in number:
                    number[v] = count
                    stack.append(v)
    return number


if __name__ == "__main__":
    graph = {"A": ["B"], "B": ["A"], "C": ["D"], "D": ["C"], "E": []}
    print(components(graph))         # {'A': 1, 'B': 1, 'C': 2, 'D': 2, 'E': 3}
