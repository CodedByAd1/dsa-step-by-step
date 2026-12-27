def dfs(graph, start):
    """Same order, with a stack of our own. Long paths cannot use up the call stack."""
    order = [start]
    marked = {start}
    stack = [iter(graph[start])]     # for each open node, the neighbours still to check
    while stack:
        for v in stack[-1]:
            if v not in marked:
                marked.add(v)
                order.append(v)
                stack.append(iter(graph[v]))
                break                # go deeper first, the others wait
        else:
            stack.pop()              # nothing new here, go back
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
