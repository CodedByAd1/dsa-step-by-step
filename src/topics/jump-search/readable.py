from math import isqrt


def jump_search(a, x):
    """Return a position of x in the sorted list a, or -1."""
    n = len(a)
    if n == 0:
        return -1
    step = isqrt(n)                       # square root, rounded down
    start = 0
    # Jump over every block whose last number is too small.
    while a[min(start + step, n) - 1] < x:
        start += step
        if start >= n:
            return -1
    # Now go through one block.
    for i in range(start, min(start + step, n)):
        if a[i] == x:
            return i
        if a[i] > x:
            break
    return -1


if __name__ == "__main__":
    numbers = [8, 17, 25, 42, 68, 91]
    print(jump_search(numbers, 68))    # 4
    print(jump_search(numbers, 50))    # -1
