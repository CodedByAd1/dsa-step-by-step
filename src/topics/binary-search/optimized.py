from bisect import bisect_left


def binary_search(a, x):
    """Return the first position of x in the sorted list a, or -1."""
    # bisect_left is a binary search that runs inside Python itself.
    # It makes one comparison in each round, and it finds
    # the first x if there are several.
    i = bisect_left(a, x)
    return i if i < len(a) and a[i] == x else -1


if __name__ == "__main__":
    numbers = [8, 17, 25, 42, 68, 91]
    print(binary_search(numbers, 25))    # 2
    print(binary_search(numbers, 50))    # -1
