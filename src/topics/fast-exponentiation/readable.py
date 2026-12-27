def power(base, n):
    """Return base to the power n, for a whole number n that is not negative."""
    result = 1
    square = base                   # base^1, then base^2, base^4, base^8 ...
    while n > 0:
        if n % 2 == 1:              # the last bit of n is 1
            result *= square
        n //= 2                     # go on with the next bit
        if n > 0:
            square *= square
    return result


if __name__ == "__main__":
    print(power(3, 13))   # 1594323
