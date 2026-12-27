def kadane(a):
    """Return the largest sum of neighbours, and the first and last place of that run."""
    here = best = a[0]
    start = first = last = 0
    for i in range(1, len(a)):
        if here < 0:            # a sum below zero only pulls the next one down
            here = 0
            start = i
        here += a[i]
        if here > best:
            best = here
            first, last = start, i
    return best, first, last


if __name__ == "__main__":
    print(kadane([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # (6, 3, 6)
