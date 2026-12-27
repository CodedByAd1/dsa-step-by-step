import random
import sys
import time


def insertion_sort(numbers):
    for i in range(1, len(numbers)):
        number, j = numbers[i], i
        while j > 0 and number < numbers[j - 1]:
            numbers[j] = numbers[j - 1]
            j -= 1
        numbers[j] = number
    return numbers


def merge_sort(numbers):
    if len(numbers) < 2:
        return numbers
    middle = len(numbers) // 2
    left, right = merge_sort(numbers[:middle]), merge_sort(numbers[middle:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if right[j] < left[i]:
            merged.append(right[j])
            j += 1
        else:
            merged.append(left[i])
            i += 1
    return merged + left[i:] + right[j:]


def measure(sort, numbers, repeats=3):
    """The shortest time of a few runs, in milliseconds. Other programs only make it longer."""
    times = []
    for _ in range(repeats):
        copy = numbers[:]
        start = time.perf_counter()
        sort(copy)
        times.append((time.perf_counter() - start) * 1000)
    return min(times)


def plot(sorts, sizes):
    """Print a bar for each method and size. The times go to stderr, as they differ on every computer."""
    for sort in sorts:
        for n in sizes:
            ms = measure(sort, [random.random() for _ in range(n)])
            print(f"{sort.__name__:15}{n:6}{ms:9.2f} ms {'#' * int(ms)}", file=sys.stderr)


if __name__ == "__main__":
    plot([insertion_sort, merge_sort, sorted], [250, 500, 1000])
    numbers = [random.random() for _ in range(500)]
    print(insertion_sort(numbers[:]) == merge_sort(numbers) == sorted(numbers))     # True
