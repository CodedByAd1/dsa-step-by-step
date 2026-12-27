def select(a, low, high, k):
    """Put the right number at a[k], as if a[low..high] were sorted."""
    while high - low >= 5:
        # The median of each group of five goes to the front.
        front = low
        for start in range(low, high + 1, 5):
            end = min(start + 4, high)
            sort_few(a, start, end)
            mid = (start + end) // 2
            a[front], a[mid] = a[mid], a[front]
            front += 1

        # The median of these medians is a good pivot.
        middle = (low + front - 1) // 2
        select(a, low, front - 1, middle)
        a[middle], a[high] = a[high], a[middle]
        p = partition(a, low, high)
        if p == k:
            return
        if k < p:
            high = p - 1
        else:
            low = p + 1
    sort_few(a, low, high)


def sort_few(a, low, high):
    """Insertion sort, for at most five numbers."""
    for i in range(low + 1, high + 1):
        j = i
        while j > low and a[j - 1] > a[j]:
            a[j - 1], a[j] = a[j], a[j - 1]
            j -= 1


def partition(a, low, high):
    """Put the pivot in its final place and return that place."""
    pivot = a[high]
    i = low
    for j in range(low, high):
        if a[j] <= pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[high] = a[high], a[i]
    return i


def kth_smallest(a, k):
    """k = 1 asks for the smallest number."""
    select(a, 0, len(a) - 1, k - 1)
    return a[k - 1]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))      # 25
