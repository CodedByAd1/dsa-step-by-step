from itertools import combinations


def swap_edges(nodes, edges):
    """Join exactly the nodes that are not joined in the old graph."""
    joined = {frozenset(edge) for edge in edges}
    return [pair for pair in combinations(nodes, 2) if frozenset(pair) not in joined]


def smallest_vertex_cover(nodes, edges):
    """Try all groups, small ones first. This part is slow."""
    for size in range(len(nodes) + 1):
        for cover in combinations(nodes, size):
            if all(a in cover or b in cover for a, b in edges):
                return set(cover)


def largest_clique(nodes, edges):
    cover = smallest_vertex_cover(nodes, swap_edges(nodes, edges))
    return [v for v in nodes if v not in cover]


if __name__ == "__main__":
    edges = ["AB", "AC", "BC", "BD", "CD", "BE", "DE", "DF", "CG", "AD"]
    print(largest_clique("ABCDEFG", edges))         # ['A', 'B', 'C', 'D']
