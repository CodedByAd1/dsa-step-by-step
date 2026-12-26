def bubble_sort(a):
    """Sort a in place."""
    end = len(a) - 1
    while end > 0:
        last_swap = 0
        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                last_swap = j
        end = last_swap              # everything after it is sorted


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    bubble_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
