import random


def one_round(nodes, edges):
    """Join groups along random edges until two are left. Return the edges between them."""
    group = {v: v for v in nodes}

    def find(v):
        while group[v] != v:
            v = group[v]
        return v

    groups = len(nodes)
    for a, b in random.sample(edges, len(edges)):       # all edges in random order
        if groups == 2:
            break
        a, b = find(a), find(b)
        if a != b:
            group[b] = a                                # contract this edge
            groups -= 1
    return [(a, b) for a, b in edges if find(a) != find(b)]


def minimum_cut(nodes, edges, rounds=100):
    """The smallest cut of many rounds. It is right with a very high chance."""
    return min((one_round(nodes, edges) for _ in range(rounds)), key=len)


if __name__ == "__main__":
    random.seed(1)
    edges = [("A", "B"), ("A", "C"), ("B", "C"), ("C", "D"), ("D", "E"), ("D", "F"), ("E", "F")]
    print(minimum_cut("ABCDEF", edges))     # [('C', 'D')]
