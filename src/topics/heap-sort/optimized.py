def heap_sort(a):
    """Sort a in place."""
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(a, i, n, a[i])
    for end in range(n - 1, 0, -1):
        value = a[end]
        a[end] = a[0]                # the largest number goes to the end
        sift_down(a, 0, end, value)


def sift_down(a, gap, size, value):
    """Move the gap down until value fits in it. The heap is a[0..size-1]."""
    child = 2 * gap + 1
    while child < size:
        if child + 1 < size and a[child + 1] > a[child]:
            child += 1
        if a[child] <= value:
            break
        a[gap] = a[child]            # one write for each level, not two
        gap = child
        child = 2 * gap + 1
    a[gap] = value


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    heap_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
