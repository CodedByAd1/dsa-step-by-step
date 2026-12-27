def first_fit(sizes, capacity):
    """Put each thing into the first bin with enough room. No size may be larger than a bin."""
    bins = []
    for size in sizes:
        for things in bins:
            if sum(things) + size <= capacity:
                things.append(size)
                break
        else:                               # it fits into no open bin
            bins.append([size])
    return bins


if __name__ == "__main__":
    print(first_fit([3, 3, 3, 7, 7, 7], 10))        # [[3, 3, 3], [7], [7], [7]]
    print(first_fit([4, 8, 1, 4, 2, 1], 10))        # [[4, 1, 4, 1], [8, 2]]
