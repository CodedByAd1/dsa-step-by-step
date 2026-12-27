def fractional_knapsack(items, size):
    """items is a list of (weight, value). Return the best value and how much of each item to take."""
    def rate(i):
        weight, value = items[i]
        return value / weight

    total = 0
    taken = {}
    for i in sorted(range(len(items)), key=rate, reverse=True):
        weight, value = items[i]
        part = min(weight, size)        # all of it, or as much as still fits
        if part == 0:
            break                       # the bag is full
        total += part * value / weight
        taken[i] = part
        size -= part
    return total, taken


if __name__ == "__main__":
    print(fractional_knapsack([(10, 60), (20, 100), (30, 120)], 50))   # (240.0, {0: 10, 1: 20, 2: 20})
