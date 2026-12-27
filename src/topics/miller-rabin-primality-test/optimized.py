WITNESSES = (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37)


def is_prime(n):
    """Always right for n below 2**64, without any random numbers."""
    if n < 2:
        return False
    for p in WITNESSES:                 # sorts out most numbers at once
        if n % p == 0:
            return n == p
    s, d = 0, n - 1
    while d % 2 == 0:
        s, d = s + 1, d // 2
    for a in WITNESSES:
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False                # n - 1 never came
    return True


if __name__ == "__main__":
    print(is_prime(561))                # False
    print(is_prime(7919))               # True
    print(is_prime(2**61 - 1))          # True
