def longest_increasing(a):
    """Return one longest increasing subsequence of a."""
    if not a:
        return []
    length = [1] * len(a)          # the longest run that ends at each number
    before = [-1] * len(a)         # the position of the number before it in that run
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i] and length[j] + 1 > length[i]:
                length[i] = length[j] + 1
                before[i] = j

    i = length.index(max(length))
    run = []
    while i != -1:
        run.append(a[i])
        i = before[i]
    return run[::-1]


if __name__ == "__main__":
    print(longest_increasing([10, 22, 9, 33, 21, 50, 41, 60, 80, 55]))   # [10, 22, 33, 50, 60, 80]
