def kth_smallest(a, k):
    """k = 1 asks for the smallest number."""
    k -= 1
    low, high = 0, len(a) - 1
    while low < high:                    # a loop needs no call stack
        # The number in the middle is a good pivot for a sorted list.
        pivot = a[(low + high) // 2]
        i, j = low, high
        while i <= j:                    # Hoare: far fewer swaps
            while a[i] < pivot:
                i += 1
            while a[j] > pivot:
                j -= 1
            if i <= j:
                a[i], a[j] = a[j], a[i]
                i += 1
                j -= 1
        if k <= j:
            high = j
        elif k >= i:
            low = i
        else:                            # between the parts, all equal the pivot
            break
    return a[k]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))      # 25
