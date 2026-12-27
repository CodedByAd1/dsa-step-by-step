from math import ceil, sqrt
from random import sample


def approximate_select(a, k):
    """Return a number close to the kth smallest of a."""
    n = len(a)
    size = min(n, max(2, round(2 * sqrt(n))))
    chosen = sorted(sample(a, size))     # random numbers of a, each taken once
    r = ceil(k * size / n)               # the same part of the way up
    return chosen[r - 1]


if __name__ == "__main__":
    numbers = list(range(1, 10001))
    guess = approximate_select(numbers, 5000)
    print(3000 < guess < 7000)           # True, after reading only 200 numbers
