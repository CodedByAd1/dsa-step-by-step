def permutations(items):
    """Return every order of the items."""
    found, row = [], []
    used = [False] * len(items)

    def fill():
        if len(row) == len(items):
            found.append(row[:])
            return
        for i, item in enumerate(items):
            if not used[i]:
                used[i] = True
                row.append(item)
                fill()
                row.pop()               # take it out again
                used[i] = False

    fill()
    return found


if __name__ == "__main__":
    print(["".join(p) for p in permutations("ABC")])   # ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
