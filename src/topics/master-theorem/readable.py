from math import log


def power(p):
    """Write n**p in a short form."""
    return "1" if p == 0 else "n" if p == 1 else f"n^{p:.3g}"


def master(a, b, k):
    """The growth of T(n) = a*T(n/b) + n**k, for whole numbers a >= 1, b >= 2 and k >= 0."""
    if a > b**k:                        # the calls at the bottom decide
        return power(log(a) / log(b))
    if a < b**k:                        # the first call decides
        return power(k)
    return "log n" if k == 0 else power(k) + " log n"       # all levels are equal


if __name__ == "__main__":
    print(master(1, 2, 0))              # log n: binary search
    print(master(2, 2, 1))              # n log n: merge sort
    print(master(7, 2, 2))              # n^2.81: Strassen
    print(master(2, 2, 2))              # n^2
