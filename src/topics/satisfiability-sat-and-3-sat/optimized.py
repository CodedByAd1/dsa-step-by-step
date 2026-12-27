def opposite(literal):
    return literal[1:] if literal[0] == "-" else "-" + literal


def make_true(clauses, literal):
    """Drop the clauses that are true now, and drop the opposite literal from all others."""
    return [[l for l in clause if l != opposite(literal)] for clause in clauses if literal not in clause]


def solve(clauses):
    """Return the literals that must be true, or None if the formula can never become true."""
    chosen = []
    while True:
        if [] in clauses:
            return None                             # a clause without any literal left
        only = next((clause[0] for clause in clauses if len(clause) == 1), None)
        if only is None:
            break
        chosen.append(only)                         # its last literal has to be true
        clauses = make_true(clauses, only)
    if not clauses:
        return chosen
    guess = min(clauses, key=len)[0]                # a short clause decides more
    for literal in (guess, opposite(guess)):
        rest = solve(make_true(clauses, literal))
        if rest is not None:
            return chosen + [literal] + rest
    return None


if __name__ == "__main__":
    formula = [["-A", "-B"], ["-A", "B", "-C"], ["A", "C"], ["-B", "-C", "D"], ["-C", "-D"]]
    print(solve(formula))                           # ['-A', 'C', '-D', '-B']
    print(solve([["A"], ["-A"]]))                   # None
