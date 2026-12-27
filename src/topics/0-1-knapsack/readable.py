def knapsack(items, size):
    """items is a list of (weight, value). Return the best value and the chosen items."""
    n = len(items)
    # table[i][w] is the best value with the first i items in a bag of size w.
    table = [[0] * (size + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        weight, value = items[i - 1]
        for w in range(size + 1):
            table[i][w] = table[i - 1][w]                       # leave item i out
            if weight <= w:
                take = table[i - 1][w - weight] + value         # or take it
                table[i][w] = max(table[i][w], take)

    # Walk back: where a value differs from the one above, the item was taken.
    chosen = []
    w = size
    for i in range(n, 0, -1):
        if table[i][w] != table[i - 1][w]:
            chosen.append(i - 1)
            w -= items[i - 1][0]
    return table[n][size], chosen[::-1]


if __name__ == "__main__":
    items = [(2, 12), (1, 10), (3, 20), (2, 15)]
    print(knapsack(items, 5))   # (37, [0, 1, 3])
