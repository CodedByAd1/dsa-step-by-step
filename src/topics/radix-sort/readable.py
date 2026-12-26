def radix_sort(a):
    """Sort a list of whole numbers in place. They must be 0 or more."""
    place = 1                        # 1 for ones, 10 for tens, 100 for hundreds
    while a and max(a) >= place:
        buckets = [[] for _ in range(10)]
        for value in a:
            digit = value // place % 10
            buckets[digit].append(value)
        a[:] = [value for bucket in buckets for value in bucket]
        place *= 10


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    radix_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
