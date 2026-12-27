def min_max(a, low, high):
    """Return the smallest and the largest number of a[low..high]."""
    if low == high:                      # one number
        return a[low], a[low]
    if high == low + 1:                  # two numbers, one comparison
        if a[low] < a[high]:
            return a[low], a[high]
        return a[high], a[low]
    mid = (low + high) // 2
    min1, max1 = min_max(a, low, mid)
    min2, max2 = min_max(a, mid + 1, high)
    smallest = min1 if min1 < min2 else min2
    largest = max1 if max1 > max2 else max2
    return smallest, largest


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(*min_max(numbers, 0, len(numbers) - 1))    # 8 91
