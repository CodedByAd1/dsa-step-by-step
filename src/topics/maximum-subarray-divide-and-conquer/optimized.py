def solve(a, low, high):
    """Return four sums for this part: all of it, the best run from its start, the best run to its end, the best run."""
    if low == high:
        return a[low], a[low], a[low], a[low]
    mid = (low + high) // 2
    total1, start1, end1, best1 = solve(a, low, mid)
    total2, start2, end2, best2 = solve(a, mid + 1, high)
    # Joining two parts takes the same few steps for every size.
    return (total1 + total2,
            max(start1, total1 + start2),
            max(end2, total2 + end1),
            max(best1, best2, end1 + start2))


def max_subarray(a):
    return solve(a, 0, len(a) - 1)[3]


if __name__ == "__main__":
    print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6
