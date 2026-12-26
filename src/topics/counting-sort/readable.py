def counting_sort(a):
    """Return a sorted copy of a list of whole numbers."""
    if not a:
        return []
    low, high = min(a), max(a)
    count = [0] * (high - low + 1)
    for value in a:
        count[value - low] += 1
    for i in range(1, len(count)):   # count[i] = how many numbers are at most low + i
        count[i] += count[i - 1]
    out = [0] * len(a)
    for value in reversed(a):        # last to first keeps equal numbers in order
        count[value - low] -= 1
        out[count[value - low]] = value
    return out


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    numbers = counting_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
