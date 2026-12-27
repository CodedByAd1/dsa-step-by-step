def binary_search(a, x):
    """Return a position of x in the sorted list a, or -1."""
    low = 0
    high = len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            low = mid + 1        # x can only be to the right
        else:
            high = mid - 1       # x can only be to the left
    return -1


if __name__ == "__main__":
    numbers = [8, 17, 25, 42, 68, 91]
    print(binary_search(numbers, 25))    # 2
    print(binary_search(numbers, 50))    # -1
