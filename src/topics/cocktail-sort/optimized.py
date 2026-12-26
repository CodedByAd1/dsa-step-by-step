def cocktail_sort(a):
    """Sort a in place."""
    low, high = 0, len(a) - 1
    while low < high:
        last_swap = low
        for j in range(low, high):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                last_swap = j
        high = last_swap                 # everything after it is sorted
        last_swap = high
        for j in range(high, low, -1):
            if a[j - 1] > a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                last_swap = j
        low = last_swap                  # everything before it is sorted


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    cocktail_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
