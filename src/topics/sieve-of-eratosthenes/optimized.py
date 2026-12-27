def sieve(n):
    """Leave out the even numbers. Place i stands for the odd number 2 * i + 1."""
    if n < 2:
        return []
    half = (n + 1) // 2
    is_prime = bytearray([1]) * half
    for i in range(1, half):
        p = 2 * i + 1
        if p * p > n:
            break
        if is_prime[i]:
            first = p * p // 2
            is_prime[first::p] = bytes(len(range(first, half, p)))      # writes all the zeros at once
    return [2] + [2 * i + 1 for i in range(1, half) if is_prime[i]]


if __name__ == "__main__":
    print(sieve(30))   # [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
