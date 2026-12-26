def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    if low < high:
        p = partition(a, low, high)
        quick_sort(a, low, p - 1)    # sort the small side
        quick_sort(a, p + 1, high)   # sort the large side


def partition(a, low, high):
    """Put the pivot in its final place and return that place."""
    pivot = a[high]
    i = low                          # next free place on the small side
    for j in range(low, high):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[high] = a[high], a[i]
    return i


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    quick_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
