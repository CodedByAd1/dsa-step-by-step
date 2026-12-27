def logarithmic(n):
    """Halve n until 1 is left: log n steps."""
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps


def linear(n):
    """One loop: n steps."""
    steps = 0
    for _ in range(n):
        steps += 1
    return steps


def linearithmic(n):
    """A halving loop inside a loop: n log n steps."""
    steps = 0
    for _ in range(n):
        steps += logarithmic(n)
    return steps


def quadratic(n):
    """A loop inside a loop: n * n steps."""
    steps = 0
    for _ in range(n):
        for _ in range(n):
            steps += 1
    return steps


def exponential(n):
    """Two calls for one item less: 2**n calls at the bottom."""
    return 1 if n == 0 else exponential(n - 1) + exponential(n - 1)


if __name__ == "__main__":
    for n in (4, 8, 16):
        print(n, logarithmic(n), linear(n), linearithmic(n), quadratic(n), exponential(n))
    # 4 2 4 8 16 16
    # 8 3 8 24 64 256
    # 16 4 16 64 256 65536
