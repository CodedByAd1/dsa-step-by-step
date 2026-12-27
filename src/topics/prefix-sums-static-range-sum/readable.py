def prefix_sums(numbers):
    """sums[i] is the sum of the first i numbers."""
    sums = [0]
    for number in numbers:
        sums.append(sums[-1] + number)
    return sums


def range_sum(sums, first, last):
    """The sum of the numbers from place first to place last. Places count from 0."""
    return sums[last + 1] - sums[first]


if __name__ == "__main__":
    sums = prefix_sums([5, 8, 6, 3, 2, 7, 2, 6])
    print(sums, range_sum(sums, 2, 6))   # [0, 5, 13, 19, 22, 24, 31, 33, 39] 20
