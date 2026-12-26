from bisect import bisect_right


def insertion_sort(a):
    """Sort a in place."""
    for i in range(1, len(a)):
        key = a[i]
        # Binary search finds the place in the sorted part a[0..i-1].
        # bisect_right goes after equal numbers, so they keep their order.
        place = bisect_right(a, key, 0, i)
        a[place + 1:i + 1] = a[place:i]    # move the larger numbers in one block
        a[place] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    insertion_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
