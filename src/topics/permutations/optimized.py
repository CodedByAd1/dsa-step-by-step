def permutations(items):
    """Heap's algorithm: each order comes from the one before it with a single swap."""
    row = list(items)
    turns = [0] * len(row)
    yield row[:]
    i = 0
    while i < len(row):
        if turns[i] < i:
            j = 0 if i % 2 == 0 else turns[i]
            row[j], row[i] = row[i], row[j]
            yield row[:]
            turns[i] += 1
            i = 0
        else:
            turns[i] = 0
            i += 1


if __name__ == "__main__":
    print(["".join(p) for p in permutations("ABC")])   # ['ABC', 'BAC', 'CAB', 'ACB', 'BCA', 'CBA']
