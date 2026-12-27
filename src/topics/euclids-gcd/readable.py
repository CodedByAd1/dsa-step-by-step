def gcd(a, b):
    """Return the greatest number that divides both a and b."""
    while b != 0:
        rest = a % b
        a = b
        b = rest
    return a


if __name__ == "__main__":
    print(gcd(48, 18), gcd(35, 12))   # 6 1
