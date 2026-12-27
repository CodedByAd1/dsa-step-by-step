from random import choice


def kth_smallest(a, k):
    """k = 1 asks for the smallest number. The list a stays as it is."""
    # Split into three parts. Numbers equal to the pivot are never
    # looked at again, so many equal numbers make it faster, not slower.
    while True:
        pivot = choice(a)
        small = [v for v in a if v < pivot]
        if k <= len(small):
            a = small
            continue
        k -= len(small)
        equal = a.count(pivot)
        if k <= equal:
            return pivot
        k -= equal
        a = [v for v in a if v > pivot]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))      # 25
