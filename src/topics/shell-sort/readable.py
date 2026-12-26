def shell_sort(a):
    """Sort a in place."""
    gap = len(a) // 2
    while gap > 0:
        for i in range(gap, len(a)):     # insertion sort, one gap at a time
            key = a[i]
            j = i
            while j >= gap and a[j - gap] > key:
                a[j] = a[j - gap]
                j -= gap
            a[j] = key
        gap //= 2


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    shell_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
