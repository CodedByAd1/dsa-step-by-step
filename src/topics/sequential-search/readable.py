def sequential_search(a, x):
    """Return the position of x in a, or -1 if it is not there."""
    for i in range(len(a)):
        if a[i] == x:
            return i
    return -1


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(sequential_search(numbers, 25))    # 3
    print(sequential_search(numbers, 50))    # -1
