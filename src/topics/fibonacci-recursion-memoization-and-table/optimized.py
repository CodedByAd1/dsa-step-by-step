def fib(n):
    """Each number needs only the two before it, so two variables replace the table."""
    current, following = 0, 1
    for _ in range(n):
        current, following = following, current + following
    return current


if __name__ == "__main__":
    print(fib(20))   # 6765
