from bisect import bisect_left


def longest_increasing(a):
    """Return one longest increasing subsequence, in O(n log n)."""
    ends = []                          # ends[k]: the smallest number that ends a run of length k + 1
    where = []                         # its position in a
    before = [-1] * len(a)
    for i, v in enumerate(a):
        k = bisect_left(ends, v)       # binary search: v can follow every end before place k
        if k > 0:
            before[i] = where[k - 1]
        ends[k:k + 1] = [v]            # replace the end, or add a longer run
        where[k:k + 1] = [i]

    run = []
    i = where[-1] if where else -1
    while i != -1:
        run.append(a[i])
        i = before[i]
    return run[::-1]


if __name__ == "__main__":
    print(longest_increasing([10, 22, 9, 33, 21, 50, 41, 60, 80, 55]))   # [10, 22, 33, 41, 60, 80]
