import random


def times_column(matrix, column):
    """Multiply a matrix by one column."""
    return [sum(value * x for value, x in zip(row, column)) for row in matrix]


def is_product(a, b, c, rounds=20):
    """Is a * b == c? False is certain. True is wrong with a chance of at most 1 in 2**rounds."""
    for _ in range(rounds):
        r = [random.randint(0, 1) for _ in c[0]]
        if times_column(a, times_column(b, r)) != times_column(c, r):
            return False
    return True


if __name__ == "__main__":
    a, b = [[1, 2], [3, 4]], [[5, 6], [7, 8]]
    print(is_product(a, b, [[19, 22], [43, 50]]))   # True
    print(is_product(a, b, [[19, 23], [43, 50]]))   # False
