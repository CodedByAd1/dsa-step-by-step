import heapq
from math import log2

SMALL = 16                           # short parts are left for the last step


def intro_sort(a):
    """Sort a in place."""
    if a:
        split(a, 0, len(a) - 1, 2 * int(log2(len(a))))
        insertion_sort(a)            # no number is far from its final place now


def split(a, low, high, limit):
    while high - low >= SMALL:
        if limit == 0:
            part = a[low:high + 1]   # Python's own heap is much faster than ours
            heapq.heapify(part)
            a[low:high + 1] = [heapq.heappop(part) for _ in range(len(part))]
            return
        limit -= 1
        p = partition(a, low, high)
        split(a, p + 1, high, limit)
        high = p                     # loop on the left side, with no second call


def partition(a, low, high):
    # The median of three numbers is rarely a poor pivot.
    pivot = sorted((a[low], a[(low + high) // 2], a[high]))[1]
    i = low - 1
    j = high + 1
    while True:
        i += 1
        while a[i] < pivot:
            i += 1
        j -= 1
        while a[j] > pivot:
            j -= 1
        if i >= j:
            return j
        a[i], a[j] = a[j], a[i]


def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    intro_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
