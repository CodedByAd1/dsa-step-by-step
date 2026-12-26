SMALL = 16                           # insertion sort is faster below this size


def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    while high - low >= SMALL:
        p = partition(a, low, high)
        # Recurse into the shorter side only, then loop on the longer one.
        # The call stack never grows past about log2(n) levels.
        if p - low < high - p:
            quick_sort(a, low, p - 1)
            low = p + 1
        else:
            quick_sort(a, p + 1, high)
            high = p - 1
    insertion_sort(a, low, high)


def partition(a, low, high):
    # Use the median of three numbers as the pivot,
    # so a list that is already sorted is no longer the worst case.
    mid = (low + high) // 2
    if a[mid] < a[low]:
        a[mid], a[low] = a[low], a[mid]
    if a[high] < a[low]:
        a[high], a[low] = a[low], a[high]
    if a[mid] < a[high]:
        a[mid], a[high] = a[high], a[mid]

    pivot = a[high]
    i = low
    for j in range(low, high):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[high] = a[high], a[i]
    return i


def insertion_sort(a, low, high):
    for i in range(low + 1, high + 1):
        value = a[i]
        j = i - 1
        while j >= low and a[j] > value:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = value


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    quick_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
