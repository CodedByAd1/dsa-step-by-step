def cut_rod(prices):
    """prices[i] is the price of a piece of length i + 1, and larger than 0.

    The rod is as long as the list.

    Return the most money, and the lengths of the pieces.
    """
    n = len(prices)
    best = [0] * (n + 1)
    first = [0] * (n + 1)              # the first piece of the best cut
    for j in range(1, n + 1):
        for i in range(1, j + 1):
            total = prices[i - 1] + best[j - i]
            if total > best[j]:
                best[j] = total
                first[j] = i

    pieces = []
    left = n
    while left > 0:
        pieces.append(first[left])
        left -= first[left]
    return best[n], pieces


if __name__ == "__main__":
    print(cut_rod([1, 5, 8, 9, 10, 17, 17, 20]))   # (22, [2, 6])
