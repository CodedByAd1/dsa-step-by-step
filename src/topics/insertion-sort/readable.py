def insertion_sort(a):
    """Sort a in place."""
    for i in range(1, len(a)):
        key = a[i]                   # take the next number out
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]          # move a larger number one place right
            j -= 1
        a[j + 1] = key               # drop it in the gap


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    insertion_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
