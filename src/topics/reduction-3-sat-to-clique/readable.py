from itertools import combinations, product


def opposite(literal):
    return literal[1:] if literal[0] == "-" else "-" + literal


def to_graph(clauses):
    """One node for each literal. Join those of different clauses that can both be true."""
    nodes = [(i, literal) for i, clause in enumerate(clauses) for literal in clause]
    edges = {(u, v) for u, v in combinations(nodes, 2)
             if u[0] != v[0] and u[1] != opposite(v[1])}
    return nodes, edges


def find_clique(clauses, edges):
    """Take one node from each clause, until all of them are joined. This part is slow."""
    groups = [[(i, literal) for literal in clause] for i, clause in enumerate(clauses)]
    for chosen in product(*groups):
        if all(pair in edges for pair in combinations(chosen, 2)):
            return chosen
    return None


def solve(clauses):
    """The literals that make the formula true, or None."""
    nodes, edges = to_graph(clauses)
    clique = find_clique(clauses, edges)
    return clique and sorted({literal for _, literal in clique})


if __name__ == "__main__":
    print(solve([["A", "-B", "-C"], ["-A", "B", "C"], ["A", "B", "C"]]))    # ['A', 'B']
    print(solve([["A", "B"], ["-A", "B"], ["A", "-B"], ["-A", "-B"]]))      # None
