def first_fit_decreasing(sizes, capacity):
    """Largest things first. A tree finds the first bin with enough room in O(log n)."""
    if not sizes:
        return []
    leaves = 1
    while leaves < len(sizes):
        leaves *= 2
    room = [capacity] * (2 * leaves)            # the most free room below each node
    bins = [[] for _ in range(leaves)]
    for size in sorted(sizes, reverse=True):
        node = 1
        while node < leaves:
            node *= 2                           # go left, if some bin there has enough room
            if room[node] < size:
                node += 1
        bins[node - leaves].append(size)
        room[node] -= size
        while node > 1:
            node //= 2
            room[node] = max(room[2 * node], room[2 * node + 1])
    return [things for things in bins if things]


if __name__ == "__main__":
    print(first_fit_decreasing([3, 3, 3, 7, 7, 7], 10))     # [[7, 3], [7, 3], [7, 3]]
    print(first_fit_decreasing([4, 8, 1, 4, 2, 1], 10))     # [[8, 2], [4, 4, 1, 1]]
