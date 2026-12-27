def solve(clauses, variables, values=None):
    """Return values that make every clause true, or None. A clause is a list such as ["A", "-B"]."""
    values = values or {}

    def is_true(literal):
        """True, False, or None if the variable has no value yet."""
        value = values.get(literal.lstrip("-"))
        return value if value is None or literal[0] != "-" else not value

    if any(all(is_true(l) is False for l in clause) for clause in clauses):
        return None                                 # this clause can never become true
    if all(any(is_true(l) for l in clause) for clause in clauses):
        return values
    x = variables[len(values)]                      # the next variable without a value
    return (solve(clauses, variables, {**values, x: True})
            or solve(clauses, variables, {**values, x: False}))


if __name__ == "__main__":
    formula = [["-A", "-B"], ["-A", "B", "-C"], ["A", "C"], ["-B", "-C", "D"], ["-C", "-D"]]
    print(solve(formula, "ABCD"))                   # {'A': True, 'B': False, 'C': False}
    print(solve([["A"], ["-A"]], "A"))              # None
