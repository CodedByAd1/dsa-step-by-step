def to_compact(n, edges):
    """Store all adjacency lists in one array, one after another.

    The neighbours of a are targets[first[a]:first[a + 1]].
    """
    first = [0] * (n + 1)
    for a, b in edges:
        first[a + 1] += 1
        first[b + 1] += 1
    for node in range(n):            # turn the counts into starting places
        first[node + 1] += first[node]

    targets = [0] * first[n]
    free = first[:]                  # the next free place of each node
    for a, b in edges:
        for u, v in ((a, b), (b, a)):
            targets[free[u]] = v
            free[u] += 1
    return first, targets


if __name__ == "__main__":
    first, targets = to_compact(4, [(0, 1), (0, 2), (1, 2), (2, 3)])
    print(first)                             # [0, 2, 4, 7, 8]
    print(targets)                           # [1, 2, 0, 2, 0, 1, 3, 2]
    print(targets[first[2]:first[3]])        # [0, 1, 3]
