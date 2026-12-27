def factorial(n):
    """A loop instead of calls, so nothing piles up on the call stack."""
    result = 1
    for k in range(2, n + 1):
        result *= k
    return result


if __name__ == "__main__":
    print(factorial(5))   # 120
