def selection_sort(a):
    """Sort a in place, filling it from both ends."""
    low, high = 0, len(a) - 1
    while low < high:
        smallest = largest = low
        for j in range(low + 1, high + 1):
            if a[j] < a[smallest]:
                smallest = j
            elif a[j] >= a[largest]:
                largest = j
        if smallest != low:
            a[low], a[smallest] = a[smallest], a[low]
            if largest == low:       # that swap has just moved the largest number
                largest = smallest
        if largest != high:
            a[high], a[largest] = a[largest], a[high]
        low += 1
        high -= 1


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    selection_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
