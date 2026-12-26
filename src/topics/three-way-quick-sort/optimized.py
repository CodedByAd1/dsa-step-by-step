from random import randint

SMALL = 16                           # insertion sort is faster below this size


def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    while high - low >= SMALL:
        pivot = a[randint(low, high)]    # sorted lists are no longer slow
        lt, i, gt = low, low, high
        while i <= gt:
            value = a[i]
            if value < pivot:
                a[lt], a[i] = value, a[lt]
                lt += 1
                i += 1
            elif value > pivot:
                a[i], a[gt] = a[gt], value
                gt -= 1
            else:
                i += 1
        # Recurse into the shorter side only, then loop on the longer one.
        if lt - low < high - gt:
            quick_sort(a, low, lt - 1)
            low = gt + 1
        else:
            quick_sort(a, gt + 1, high)
            high = lt - 1
    insertion_sort(a, low, high)


def insertion_sort(a, low, high):
    for i in range(low + 1, high + 1):
        key = a[i]
        j = i - 1
        while j >= low and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    quick_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
