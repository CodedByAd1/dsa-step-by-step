import random


def passes(a, n, s, d):
    """Does n look like a prime to the number a? Here n - 1 = 2**s * d."""
    x = pow(a, d, n)                    # a**d mod n
    if x in (1, n - 1):
        return True
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1:
            return True
    return False                        # impossible for a prime


def is_probably_prime(n, rounds=20):
    """False is certain. True is wrong with a chance of at most 1 in 4**rounds."""
    if n < 4:
        return n in (2, 3)
    if n % 2 == 0:
        return False
    s, d = 0, n - 1
    while d % 2 == 0:
        s, d = s + 1, d // 2
    return all(passes(random.randint(2, n - 2), n, s, d) for _ in range(rounds))


if __name__ == "__main__":
    print(is_probably_prime(561))               # False: 561 = 3 * 11 * 17
    print(is_probably_prime(7919))              # True
    print(is_probably_prime(2**127 - 1))        # True: a prime with 39 digits
