from itertools import combinations


def check(numbers, target, places):
    """Quick: are these really some of the numbers, and do they add up to the target?"""
    all_different = len(set(places)) == len(places)
    return all_different and sum(numbers[i] for i in places) == target


def solve(numbers, target):
    """Slow: try all 2**n groups. Returns the places of the numbers, or None."""
    for size in range(len(numbers) + 1):
        for places in combinations(range(len(numbers)), size):
            if check(numbers, target, places):
                return list(places)
    return None


if __name__ == "__main__":
    numbers = [3, 34, 4, 12, 5, 2]
    print(check(numbers, 9, [2, 4]))    # True: 4 + 5
    print(solve(numbers, 9))            # [2, 4]
    print(solve(numbers, 30))           # None
