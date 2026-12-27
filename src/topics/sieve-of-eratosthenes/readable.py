def sieve(n):
    """Return all prime numbers up to n."""
    is_prime = [True] * (n + 1)
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
        p += 1
    return [v for v in range(2, n + 1) if is_prime[v]]


if __name__ == "__main__":
    print(sieve(30))   # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
