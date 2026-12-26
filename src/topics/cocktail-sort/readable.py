def cocktail_sort(a):
    """Sort a in place."""
    low, high = 0, len(a) - 1
    while low < high:
        swapped = False
        for j in range(low, high):       # carry the largest number right
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        high -= 1
        for j in range(high, low, -1):   # carry the smallest number left
            if a[j - 1] > a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                swapped = True
        low += 1
        if not swapped:                  # every pair was in order
            return


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    cocktail_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
