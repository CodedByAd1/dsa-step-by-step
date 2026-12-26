GAPS = [701, 301, 132, 57, 23, 10, 4, 1]   # found by experiment (Marcin Ciura, 2001)


def shell_sort(a):
    """Sort a in place."""
    for gap in GAPS:
        for i in range(gap, len(a)):
            key = a[i]
            j = i
            while j >= gap and a[j - gap] > key:
                a[j] = a[j - gap]
                j -= gap
            a[j] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    shell_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
