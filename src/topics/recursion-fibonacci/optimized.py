def fib(n):
    """Only the last two numbers are needed, so a loop does it without any calls."""
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


if __name__ == "__main__":
    print([fib(n) for n in range(10)])   # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
