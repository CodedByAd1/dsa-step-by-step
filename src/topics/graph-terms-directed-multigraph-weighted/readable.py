def neighbours(edges, node):
    """Return the nodes that share an edge with this node."""
    return [b if a == node else a for a, b in edges if node in (a, b)]


def degree(edges, node):
    """Count the ends of edges at this node. A loop has both of its ends there."""
    return sum((a == node) + (b == node) for a, b in edges)


def out_degree(arrows, node):
    return sum(a == node for a, b in arrows)


def in_degree(arrows, node):
    return sum(b == node for a, b in arrows)


def is_path(edges, walk):
    """A path follows edges and visits no node twice."""
    if len(set(walk)) < len(walk):
        return False
    return all(b in neighbours(edges, a) for a, b in zip(walk, walk[1:]))


def is_connected(edges, nodes):
    """Check that every node can be reached from the first one."""
    reached = [nodes[0]]
    for node in reached:             # the list grows while we go through it
        for other in neighbours(edges, node):
            if other not in reached:
                reached.append(other)
    return len(reached) == len(nodes)


if __name__ == "__main__":
    edges = [("A", "B"), ("A", "C"), ("B", "C"), ("C", "D")]
    print(neighbours(edges, "C"))                     # ['A', 'B', 'D']
    print(degree(edges, "C"))                         # 3
    print(in_degree(edges, "C"), out_degree(edges, "C"))   # 2 1
    print(is_path(edges, ["A", "B", "C", "D"]))       # True
    print(is_connected(edges, ["A", "B", "C", "D"]))  # True
