from random import randrange

SMALL = 16                           # insertion sort is faster below this size


def quick_sort(a, low, high):
    """Sort a[low..high] in place."""
    while high - low >= SMALL:
        p = partition(a, low, high)
        # Recurse into the shorter side only, then loop on the longer one.
        # The call stack never grows past about log2(n) levels.
        if p - low < high - p:
            quick_sort(a, low, p)
            low = p + 1
        else:
            quick_sort(a, p + 1, high)
            high = p
    insertion_sort(a, low, high)


def partition(a, low, high):
    # Leave out the last number: if it were the pivot, one side could be empty.
    pivot = a[randrange(low, high)]
    i = low - 1
    j = high + 1
    while True:
        i += 1
        while a[i] < pivot:
            i += 1
        j -= 1
        while a[j] > pivot:
            j -= 1
        if i >= j:
            return j
        a[i], a[j] = a[j], a[i]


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
