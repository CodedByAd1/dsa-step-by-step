def sequential_looks(numbers, target):
    """How many numbers are looked at, one after the other, until the target is found?"""
    for looks, number in enumerate(numbers, start=1):
        if number == target:
            return looks


def binary_looks(numbers, target):
    """The same for binary search. The numbers must be sorted."""
    low, high, looks = 0, len(numbers) - 1, 0
    while low <= high:
        middle = (low + high) // 2
        looks += 1
        if numbers[middle] == target:
            return looks
        if numbers[middle] < target:
            low = middle + 1
        else:
            high = middle - 1


def study(count_looks, n):
    """Best, average and worst case, if every place is equally likely."""
    numbers = list(range(n))
    looks = [count_looks(numbers, target) for target in numbers]
    return min(looks), sum(looks) / n, max(looks)


if __name__ == "__main__":
    print(study(sequential_looks, 1000))    # (1, 500.5, 1000)
    print(study(binary_looks, 1000))        # (1, 8.987, 10)
