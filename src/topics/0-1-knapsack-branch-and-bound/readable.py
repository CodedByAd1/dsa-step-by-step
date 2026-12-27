from heapq import heappop, heappush


def knapsack(items, size):
    """items is a list of (weight, value). Return the best value and the chosen items."""
    order = sorted(range(len(items)), key=lambda i: items[i][1] / items[i][0], reverse=True)

    def bound(level, weight, value):
        """The most that can be reached if the rest of the bag may be filled with pieces."""
        for i in order[level:]:
            w, v = items[i]
            if weight + w > size:
                return value + (size - weight) * v / w
            weight += w
            value += v
        return value

    best, chosen = 0, []
    # Each open node: its bound (negative, so that the highest comes first), level, weight, value, items taken.
    open_nodes = [(-bound(0, 0, 0), 0, 0, 0, [])]
    while open_nodes:
        limit, level, weight, value, taken = heappop(open_nodes)
        if -limit <= best or level == len(items):
            break                                       # no open node can be better
        i = order[level]
        for w, v, t in [(weight + items[i][0], value + items[i][1], taken + [i]), (weight, value, taken)]:
            if w > size:
                continue                                # too heavy
            if v > best:
                best, chosen = v, t
            limit = bound(level + 1, w, v)
            if limit > best:
                heappush(open_nodes, (-limit, level + 1, w, v, t))
    return best, sorted(chosen)


if __name__ == "__main__":
    items = [(2, 12), (1, 10), (3, 20), (2, 15)]
    print(knapsack(items, 5))   # (37, [0, 1, 3])
