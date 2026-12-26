from math import log2

SMALL = 16                           # insertion sort is faster up to this size


def intro_sort(a):
    """Sort a in place."""
    if a:
        limit = 2 * int(log2(len(a)))
        sort_part(a, 0, len(a) - 1, limit)


def sort_part(a, low, high, limit):
    """Sort a[low..high], splitting it at most limit times in a row."""
    if high - low < SMALL:
        insertion_sort(a, low, high)
    elif limit == 0:                 # the splits have been poor
        heap_sort(a, low, high)
    else:
        p = partition(a, low, high)
        sort_part(a, low, p - 1, limit - 1)
        sort_part(a, p + 1, high, limit - 1)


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


def heap_sort(a, low, high):
    n = high - low + 1
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, low, i, n)
    for end in range(n - 1, 0, -1):
        a[low], a[low + end] = a[low + end], a[low]
        sift_down(a, low, 0, end)


def sift_down(a, low, i, size):
    """Move position i of the heap down. The heap begins at a[low]."""
    while 2 * i + 1 < size:
        child = 2 * i + 1
        if child + 1 < size and a[low + child + 1] > a[low + child]:
            child += 1
        if a[low + child] <= a[low + i]:
            return
        a[low + i], a[low + child] = a[low + child], a[low + i]
        i = child


def insertion_sort(a, low, high):
    for i in range(low + 1, high + 1):
        key = a[i]
        j = i - 1
        while j >= low and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    intro_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
