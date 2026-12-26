MIN_RUN = 32                         # shorter runs are grown with insertion sort


def tim_sort(a):
    """Sort a in place."""
    runs = []                        # finished runs, as (start, end)
    start = 0
    while start < len(a):
        end = find_run(a, start)
        if end - start < MIN_RUN:
            longer = min(start + MIN_RUN, len(a))
            insertion_sort(a, start, end, longer)
            end = longer
        runs.append((start, end))
        start = end
        while len(runs) > 1 and (i := next_merge(runs)) is not None:
            merge_runs(a, runs, i)
    while len(runs) > 1:             # merge whatever is still waiting
        i = len(runs) - 2
        if i > 0 and size(runs[i - 1]) < size(runs[i + 1]):
            i -= 1
        merge_runs(a, runs, i)


def find_run(a, start):
    """Return the end of the run that begins at start. Turn it round if it falls."""
    end = start + 1
    if end == len(a):
        return end
    falls = a[end] < a[start]
    while end < len(a) and (a[end] < a[end - 1]) == falls:
        end += 1
    if falls:
        a[start:end] = a[start:end][::-1]
    return end


def size(run):
    return run[1] - run[0]


def next_merge(runs):
    """Return which run to merge with the one after it, or None if none is needed."""
    s = [size(run) for run in runs]
    n = len(s)
    # Each run must be longer than the next two together.
    if (n > 2 and s[-3] <= s[-2] + s[-1]) or (n > 3 and s[-4] <= s[-3] + s[-2]):
        return n - 3 if s[-3] < s[-1] else n - 2
    return n - 2 if s[-2] <= s[-1] else None


def merge_runs(a, runs, i):
    """Merge run i with the run after it."""
    (low, mid), (_, high) = runs[i], runs[i + 1]
    runs[i:i + 2] = [(low, high)]
    first = a[low:mid]               # copy the first run out to make room
    x, y, k = 0, mid, low
    while x < len(first) and y < high:
        if first[x] <= a[y]:         # <= keeps equal numbers in order
            a[k] = first[x]
            x += 1
        else:
            a[k] = a[y]
            y += 1
        k += 1
    a[k:k + len(first) - x] = first[x:]


def insertion_sort(a, low, start, high):
    """Sort a[low..high-1], where a[low..start-1] is already sorted."""
    for i in range(start, high):
        key = a[i]
        j = i - 1
        while j >= low and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    tim_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
