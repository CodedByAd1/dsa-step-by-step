def bubble_sort(a):
    """Sort a in place."""
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:              # every pair was in order
            return


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    bubble_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
