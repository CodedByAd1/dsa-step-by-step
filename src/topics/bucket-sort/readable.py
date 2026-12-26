def bucket_sort(a):
    """Sort a list of whole numbers in place."""
    if not a:
        return
    low, high = min(a), max(a)
    k = (len(a) + 1) // 2            # one bucket for every two numbers
    width = (high - low) // k + 1    # how many values each bucket covers
    buckets = [[] for _ in range(k)]
    for value in a:
        buckets[(value - low) // width].append(value)
    place = 0
    for bucket in buckets:
        insertion_sort(bucket)
        for value in bucket:
            a[place] = value
            place += 1


def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    bucket_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
