def exponential_search(a, x):
    """Return a position of x in the sorted list a, or -1."""
    n = len(a)
    if n == 0:
        return -1
    if a[0] == x:
        return 0
    # Double the bound until it is past x.
    bound = 1
    while bound < n and a[bound] <= x:
        bound *= 2
    # Binary search between the last two bounds.
    low = bound // 2
    high = min(bound, n - 1)
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            low = mid + 1
        else:
            high = mid - 1
    return -1


if __name__ == "__main__":
    numbers = [8, 17, 25, 42, 68, 91]
    print(exponential_search(numbers, 68))    # 4
    print(exponential_search(numbers, 50))    # -1
