def selection_sort(a):
    """Sort a in place."""
    n = len(a)
    for i in range(n - 1):
        smallest = i                 # position of the smallest number so far
        for j in range(i + 1, n):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    selection_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
