def quickselect(a, low, high, k):
    """Return the number that belongs at a[k] when a is sorted."""
    if low == high:
        return a[low]
    p = partition(a, low, high)
    if p == k:
        return a[p]
    if k < p:
        return quickselect(a, low, p - 1, k)     # only the small side
    return quickselect(a, p + 1, high, k)        # only the large side


def partition(a, low, high):
    """Put the pivot in its final place and return that place."""
    pivot = a[high]
    i = low
    for j in range(low, high):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[high] = a[high], a[i]
    return i


def kth_smallest(a, k):
    """k = 1 asks for the smallest number."""
    return quickselect(a, 0, len(a) - 1, k - 1)


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))              # 25
