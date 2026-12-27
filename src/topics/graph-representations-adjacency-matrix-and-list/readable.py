def to_matrix(n, edges):
    """matrix[a][b] is 1 if there is an edge between a and b."""
    matrix = [[0] * n for _ in range(n)]
    for a, b in edges:
        matrix[a][b] = 1
        matrix[b][a] = 1             # leave this out if edges go one way only
    return matrix


def to_lists(n, edges):
    """lists[a] holds the neighbours of a."""
    lists = [[] for _ in range(n)]
    for a, b in edges:
        lists[a].append(b)
        lists[b].append(a)           # leave this out if edges go one way only
    return lists


if __name__ == "__main__":
    edges = [(0, 1), (0, 2), (1, 2), (2, 3)]
    for row in to_matrix(4, edges):
        print(*row)
    # 0 1 1 0
    # 1 0 1 0
    # 1 1 0 1
    # 0 0 1 0
    for node, neighbours in enumerate(to_lists(4, edges)):
        print(node, neighbours)
    # 0 [1, 2]
    # 1 [0, 2]
    # 2 [0, 1, 3]
    # 3 [2]
