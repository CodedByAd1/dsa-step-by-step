def levels(a, b, work, n):
    """For T(n) = a*T(n/b) + work(n): the sum of the work on each level. n is a power of b."""
    sums = []
    calls = 1
    while True:
        sums.append(calls * work(n))
        if n == 1:
            return sums
        calls *= a                      # each call makes a new ones
        n //= b                         # and each of them is b times smaller


if __name__ == "__main__":
    print(levels(2, 2, lambda n: n, 16))        # [16, 16, 16, 16, 16]: all equal
    print(levels(3, 2, lambda n: n, 16))        # [16, 24, 36, 54, 81]: the last level decides
    print(levels(2, 2, lambda n: n * n, 16))    # [256, 128, 64, 32, 16]: the first call decides
