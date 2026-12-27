def maximum_matching(fits):
    """fits[a] lists everybody on the right that a fits with. Return the pairs as {a: b}."""
    partner = {}                               # for each b on the right, its a

    def find(a, asked):
        """Find somebody for a. Others may have to move to a new partner."""
        for b in fits[a]:
            if b in asked:
                continue
            asked.add(b)
            if b not in partner or find(partner[b], asked):
                partner[b] = a
                return True
        return False

    for a in fits:
        find(a, set())
    return {a: b for b, a in partner.items()}


if __name__ == "__main__":
    fits = {"A": [1, 2], "B": [1], "C": [2, 3]}
    pairs = maximum_matching(fits)
    print(sorted(pairs.items()))               # [('A', 2), ('B', 1), ('C', 3)]
