from collections import deque


def maximum_matching(fits):
    """fits[a] lists everybody on the right that a fits with. Return the pairs as {a: b}."""
    right_of = {}                              # the partner of each a
    left_of = {}                               # the partner of each b

    def find_levels():
        """Search from all free a at once. Return the level that first reaches a free b, or None."""
        level.clear()
        level.update((a, 0) for a in fits if a not in right_of)
        queue = deque(level)
        last = None
        while queue:
            a = queue.popleft()
            if last is not None and level[a] > last:
                break
            for b in fits[a]:
                if b not in left_of:
                    last = level[a]
                elif left_of[b] not in level:
                    level[left_of[b]] = level[a] + 1
                    queue.append(left_of[b])
        return last

    def find(a):
        """Find somebody for a, going up one level with each step."""
        for b in fits[a]:
            other = left_of.get(b)
            if other is None:
                works = level[a] == last       # only the shortest paths count in this phase
            else:
                works = level.get(other) == level[a] + 1 and find(other)
            if works:
                right_of[a] = b
                left_of[b] = a
                return True
        level[a] = None                        # a dead end, do not come here again
        return False

    level = {}
    while (last := find_levels()) is not None:
        for a in fits:
            if a not in right_of:
                find(a)
    return right_of


if __name__ == "__main__":
    fits = {"A": [1, 2], "B": [1], "C": [2, 3]}
    pairs = maximum_matching(fits)
    print(sorted(pairs.items()))               # [('A', 2), ('B', 1), ('C', 3)]
