def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    if low < high:
        p = partition(a, low, high)
        quick_sort(a, low, p)        # p stays in the left part here
        quick_sort(a, p + 1, high)


def partition(a, low, high):
    """Split a[low..high]. Nothing up to the returned place is larger than anything after it."""
    pivot = a[(low + high) // 2]
    i = low - 1
    j = high + 1
    while True:
        i += 1
        while a[i] < pivot:          # skip numbers that are on the correct side
            i += 1
        j -= 1
        while a[j] > pivot:
            j -= 1
        if i >= j:                   # i and j have met
            return j
        a[i], a[j] = a[j], a[i]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    quick_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
