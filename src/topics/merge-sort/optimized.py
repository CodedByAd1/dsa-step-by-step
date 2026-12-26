def merge_sort(a):
    """Sort a without recursion, using one spare list for every merge."""
    n = len(a)
    spare = [0] * n
    size = 1
    while size < n:                  # merge parts of 1, then 2, 4, 8, ...
        for low in range(0, n - size, 2 * size):
            mid = low + size
            high = min(low + 2 * size, n)
            if a[mid - 1] > a[mid]:  # skip parts already in order
                merge(a, spare, low, mid, high)
        size *= 2


def merge(a, spare, low, mid, high):
    """Join a[low..mid-1] and a[mid..high-1]."""
    # Only the left half needs a copy: the right half is never
    # overwritten before it has been read.
    spare[low:mid] = a[low:mid]
    i, j, k = low, mid, low
    while i < mid and j < high:
        if spare[i] <= a[j]:
            a[k] = spare[i]
            i += 1
        else:
            a[k] = a[j]
            j += 1
        k += 1
    a[k:k + mid - i] = spare[i:mid]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    merge_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
