from itertools import permutations


def to_roads(nodes, edges):
    """An edge becomes a road of length 1. A missing edge becomes one of length 2."""
    joined = {frozenset(edge) for edge in edges}
    return {(a, b): 1 if frozenset((a, b)) in joined else 2 for a in nodes for b in nodes if a != b}


def shortest_tour(nodes, length):
    """Try all orders of the towns. This part is slow."""
    def around(tour):
        return sum(length[a, b] for a, b in zip(tour, tour[1:] + tour[:1]))

    return min(((nodes[0],) + rest for rest in permutations(nodes[1:])), key=around), around


def hamiltonian_cycle(nodes, edges):
    """Return the cycle for a graph with at least 3 nodes, or None."""
    tour, around = shortest_tour(nodes, to_roads(nodes, edges))
    return tour if around(tour) == len(nodes) else None


if __name__ == "__main__":
    edges = ["AB", "AC", "BD", "CE", "DE", "DF", "BF", "CF"]
    print(hamiltonian_cycle("ABCDEF", edges))       # ('A', 'B', 'F', 'D', 'E', 'C')
    print(hamiltonian_cycle("ABCD", ["AB", "AC", "AD", "BC"]))      # None
