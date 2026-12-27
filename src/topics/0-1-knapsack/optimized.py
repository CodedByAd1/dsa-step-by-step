def best_value(items, size):
    """Return only the best value, keeping one row instead of the whole table."""
    row = [0] * (size + 1)
    for weight, value in items:
        # From large bags to small ones, so that no item is used twice.
        for w in range(size, weight - 1, -1):
            row[w] = max(row[w], row[w - weight] + value)
    return row[size]


if __name__ == "__main__":
    print(best_value([(2, 12), (1, 10), (3, 20), (2, 15)], 5))   # 37
