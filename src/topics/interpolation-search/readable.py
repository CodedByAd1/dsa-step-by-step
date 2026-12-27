def interpolation_search(a, x):
    """Return a position of x in the sorted list a, or -1."""
    low = 0
    high = len(a) - 1
    while low <= high and a[low] <= x <= a[high]:
        if a[low] == a[high]:
            return low                    # every number here is x
        # Guess the place from the size of x.
        pos = low + (x - a[low]) * (high - low) // (a[high] - a[low])
        if a[pos] == x:
            return pos
        if a[pos] < x:
            low = pos + 1
        else:
            high = pos - 1
    return -1


if __name__ == "__main__":
    numbers = [8, 17, 25, 42, 68, 91]
    print(interpolation_search(numbers, 68))    # 4
    print(interpolation_search(numbers, 50))    # -1
