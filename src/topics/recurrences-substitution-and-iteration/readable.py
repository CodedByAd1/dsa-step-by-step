from math import log2

# The time of a method, from the time T of a smaller input. T(1) = 1.
RULES = {
    "binary search": (lambda n, T: T(n // 2) + 1, lambda n: log2(n) + 1),
    "merge sort": (lambda n, T: 2 * T(n // 2) + n, lambda n: n * log2(n) + n),
    "quick sort, bad luck": (lambda n, T: T(n - 1) + n, lambda n: n * (n + 1) / 2),
    "Tower of Hanoi": (lambda n, T: 2 * T(n - 1) + 1, lambda n: 2**n - 1),
}


def follow(rule, n):
    """Use the rule again and again, until T(1) is reached."""
    return 1 if n == 1 else rule(n, lambda smaller: follow(rule, smaller))


if __name__ == "__main__":
    for name, (rule, formula) in RULES.items():
        print(name, follow(rule, 16), round(formula(16)))
    # binary search 5 5
    # merge sort 80 80
    # quick sort, bad luck 136 136
    # Tower of Hanoi 65535 65535
