def counting_sort(a):
    """Sort a list of whole numbers in place."""
    if not a:
        return
    low = min(a)
    count = [0] * (max(a) - low + 1)
    for value in a:
        count[value - low] += 1
    place = 0
    for i, times in enumerate(count):    # write each value as often as it was counted
        a[place:place + times] = [low + i] * times
        place += times


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    counting_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
