def sequential_search(a, x):
    """Return the position of x in a, or -1 if it is not there."""
    # index() is the same search, but it runs inside Python itself.
    # That is many times faster than a loop written in Python.
    try:
        return a.index(x)
    except ValueError:
        return -1


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(sequential_search(numbers, 25))    # 3
    print(sequential_search(numbers, 50))    # -1
