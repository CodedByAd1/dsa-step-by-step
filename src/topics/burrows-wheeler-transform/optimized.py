def transform(text):
    """Sort only the starting places, not whole copies of the text."""
    text += "$"
    n = len(text)
    order = list(range(n))
    rank = [ord(c) for c in text]
    length = 1
    while length < 2 * n:                       # the places are sorted by their first `length` letters
        def key(i):
            return rank[i], rank[(i + length) % n]
        order.sort(key=key)
        fresh = [0] * n
        for before, i in zip(order, order[1:]):
            fresh[i] = fresh[before] + (key(i) != key(before))
        rank = fresh
        length *= 2
    return "".join(text[i - 1] for i in order)  # the letter before each place


if __name__ == "__main__":
    print(transform("BANANA"))                  # ANNB$AA
