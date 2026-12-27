def build_heap(a):
    """Turn a list into a max heap, in place.

    Moves a gap down and writes the number once at the end. The gap first goes all the
    way down along the larger children, and then the number climbs up to its place.
    Most numbers belong near the bottom, so this saves some of the comparisons.
    """
    n = len(a)
    for root in range(n // 2 - 1, -1, -1):
        number = a[root]
        gap = root
        while 2 * gap + 2 < n:
            child = 2 * gap + 1
            if a[child + 1] > a[child]:
                child += 1
            a[gap] = a[child]
            gap = child
        if 2 * gap + 1 < n:          # a last parent with only one child
            a[gap] = a[2 * gap + 1]
            gap = 2 * gap + 1
        while gap > root and a[(gap - 1) // 2] < number:
            a[gap] = a[(gap - 1) // 2]
            gap = (gap - 1) // 2
        a[gap] = number


if __name__ == "__main__":
    numbers = [8, 12, 17, 25, 34, 38, 42]
    build_heap(numbers)
    print(numbers)   # [42, 34, 38, 25, 12, 8, 17]
