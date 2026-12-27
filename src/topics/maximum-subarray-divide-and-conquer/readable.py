def best_from(numbers):
    """Return the largest sum of a run that starts at the first number."""
    best = total = numbers[0]
    for value in numbers[1:]:
        total += value
        best = max(best, total)
    return best


def max_subarray(a):
    """Return the largest sum of neighbours. The list must not be empty."""
    if len(a) == 1:
        return a[0]
    mid = len(a) // 2
    left, right = a[:mid], a[mid:]
    cross = best_from(left[::-1]) + best_from(right)    # both ways from the cut
    return max(max_subarray(left), max_subarray(right), cross)


if __name__ == "__main__":
    print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6
