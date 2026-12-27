from collections import defaultdict


def set_cover(sets):
    """Like the simple version, but each number is counted only once for each set."""
    holders = defaultdict(list)             # the sets that hold each number
    for i, numbers in enumerate(sets):
        for number in numbers:
            holders[number].append(i)

    fresh = [len(numbers) for numbers in sets]
    covered = set()
    chosen = []
    while len(covered) < len(holders):
        best = max(range(len(sets)), key=fresh.__getitem__)
        chosen.append(best)
        for number in sets[best]:
            if number not in covered:
                covered.add(number)
                for i in holders[number]:
                    fresh[i] -= 1           # this number is not new for them any more
    return chosen


if __name__ == "__main__":
    print(set_cover([{1, 2, 3, 4}, {5, 6, 7, 8}, {2, 3, 4, 5, 6, 7}, {1, 8}]))      # [2, 3]
    print(set_cover([{1, 2}, {3, 4}, {5, 6}, {1, 3, 5}, {2, 4, 6}]))                # [3, 4]
