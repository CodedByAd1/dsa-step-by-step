def heap_sort(a):
    """Sort a in place."""
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):  # build the heap, last parent first
        sift_down(a, i, n)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]      # the largest number goes to the end
        sift_down(a, 0, end)


def sift_down(a, i, size):
    """Move a[i] down until no child is larger. The heap is a[0..size-1]."""
    while 2 * i + 1 < size:
        child = 2 * i + 1                # left child
        if child + 1 < size and a[child + 1] > a[child]:
            child += 1                   # the right child is larger
        if a[child] <= a[i]:
            return
        a[i], a[child] = a[child], a[i]
        i = child


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    heap_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
