class Term:
    def __init__(self, coef, exp):
        self.coef = coef                 # the number in front
        self.exp = exp                   # the power of x
        self.next = None


def add(a, b):
    """Add two polynomials whose terms are sorted by power, highest first."""
    dummy = tail = Term(0, 0)            # the sum grows behind this node
    while a is not None or b is not None:
        if b is None or (a is not None and a.exp > b.exp):
            coef, exp, a = a.coef, a.exp, a.next
        elif a is None or b.exp > a.exp:
            coef, exp, b = b.coef, b.exp, b.next
        else:                            # the same power in both
            coef, exp = a.coef + b.coef, a.exp
            a, b = a.next, b.next
        if coef != 0:
            tail.next = Term(coef, exp)
            tail = tail.next
    return dummy.next


def from_pairs(pairs):
    dummy = tail = Term(0, 0)
    for coef, exp in pairs:
        tail.next = Term(coef, exp)
        tail = tail.next
    return dummy.next


def to_pairs(term):
    pairs = []
    while term is not None:
        pairs.append((term.coef, term.exp))
        term = term.next
    return pairs


if __name__ == "__main__":
    a = from_pairs([(5, 4), (3, 2), (-7, 1), (2, 0)])   # 5x^4 + 3x^2 - 7x + 2
    b = from_pairs([(4, 3), (6, 2), (7, 1), (9, 0)])    # 4x^3 + 6x^2 + 7x + 9
    print(to_pairs(add(a, b)))       # [(5, 4), (4, 3), (9, 2), (11, 0)]
