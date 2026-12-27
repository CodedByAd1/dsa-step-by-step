def min_max(a):
    """Return the smallest and the largest number of a."""
    # Take the numbers in pairs. The smaller one of a pair can only be
    # the minimum, and the larger one only the maximum. That is three
    # comparisons for two numbers, and no recursion is needed.
    start = len(a) % 2
    smallest = largest = a[0]            # used up first if n is odd
    for i in range(start, len(a), 2):
        x, y = a[i], a[i + 1]
        if y < x:
            x, y = y, x
        if x < smallest:
            smallest = x
        if y > largest:
            largest = y
    return smallest, largest


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(*min_max(numbers))             # 8 91
