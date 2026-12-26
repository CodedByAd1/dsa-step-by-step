def radix_sort(a):
    """Sort a list of whole numbers in place. They must be 0 or more."""
    spare = [0] * len(a)
    largest = max(a, default=0)
    shift = 0
    while largest >> shift:          # 8 bits at a time, so 256 buckets
        start = [0] * 257
        for value in a:
            start[(value >> shift & 255) + 1] += 1
        for d in range(256):         # start[d] = where bucket d begins
            start[d + 1] += start[d]
        for value in a:
            d = value >> shift & 255
            spare[start[d]] = value
            start[d] += 1
        a[:] = spare
        shift += 8


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    radix_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
