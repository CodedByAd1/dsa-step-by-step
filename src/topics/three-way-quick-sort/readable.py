def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    if low >= high:
        return
    pivot = a[low]
    lt, gt = low, high               # the pivots end up in a[lt..gt]
    i = low + 1
    while i <= gt:
        if a[i] < pivot:             # goes to the left group
            a[lt], a[i] = a[i], a[lt]
            lt += 1
            i += 1
        elif a[i] > pivot:           # goes to the right group
            a[i], a[gt] = a[gt], a[i]
            gt -= 1                  # a[i] is new, so check it next
        else:                        # equal, so it stays in the middle
            i += 1
    quick_sort(a, low, lt - 1)
    quick_sort(a, gt + 1, high)


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    quick_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
