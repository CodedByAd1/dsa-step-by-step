def suffix_array(text):
    """Sort by 1, 2, 4, 8 ... letters. Each round uses the ranks of the round before."""
    n = len(text)
    rank = [ord(c) for c in text]
    order = list(range(n))
    k = 1
    while True:
        def pair(i):
            return rank[i], rank[i + k] if i + k < n else -1

        order.sort(key=pair)
        fresh = [0] * n
        for before, i in zip(order, order[1:]):
            fresh[i] = fresh[before] + (pair(i) != pair(before))
        rank = fresh
        if n == 0 or rank[order[-1]] == n - 1:      # every suffix has its own rank
            return order
        k *= 2


if __name__ == "__main__":
    print(suffix_array("BANANA"))                   # [5, 3, 1, 0, 4, 2]
