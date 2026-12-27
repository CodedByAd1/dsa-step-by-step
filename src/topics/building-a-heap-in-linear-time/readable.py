def move_down(a, i):
    """Move a[i] down until no child is larger."""
    while 2 * i + 1 < len(a):
        child = 2 * i + 1
        if child + 1 < len(a) and a[child + 1] > a[child]:
            child += 1               # the right child is the larger one
        if a[child] <= a[i]:
            return
        a[i], a[child] = a[child], a[i]
        i = child


def build_heap(a):
    """Turn a list into a max heap, in place."""
    last_parent = len(a) // 2 - 1
    for i in range(last_parent, -1, -1):
        move_down(a, i)


if __name__ == "__main__":
    numbers = [8, 12, 17, 25, 34, 38, 42]
    build_heap(numbers)
    print(numbers)   # [42, 34, 38, 25, 12, 8, 17]
