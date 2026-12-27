import random


def estimate_pi(n):
    """Throw n darts at a square, and count those that land in the quarter circle."""
    inside = 0
    for _ in range(n):
        x, y = random.random(), random.random()
        if x * x + y * y <= 1:
            inside += 1
    return 4 * inside / n


if __name__ == "__main__":
    random.seed(1)
    print(round(estimate_pi(1_000_000), 1))     # 3.1
