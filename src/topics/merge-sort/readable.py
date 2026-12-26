def merge_sort(a, low, high):
    """Sort a[low..high]."""
    if low < high:
        mid = (low + high) // 2
        merge_sort(a, low, mid)
        merge_sort(a, mid + 1, high)
        merge(a, low, mid, high)


def merge(a, low, mid, high):
    """Join two sorted halves into one sorted part."""
    left = a[low:mid + 1]
    right = a[mid + 1:high + 1]
    i = j = 0
    k = low
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:      # <= keeps equal numbers in order
            a[k] = left[i]
            i += 1
        else:
            a[k] = right[j]
            j += 1
        k += 1
    while i < len(left):             # copy what is left over
        a[k] = left[i]
        i += 1
        k += 1
    while j < len(right):
        a[k] = right[j]
        j += 1
        k += 1


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    merge_sort(numbers, 0, len(numbers) - 1)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
