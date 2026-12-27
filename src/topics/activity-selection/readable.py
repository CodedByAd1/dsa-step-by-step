def select_activities(activities):
    """activities is a list of (start, end). Return as many as possible that do not overlap."""
    chosen = []
    free = float("-inf")                # the time from which the hall is free
    for start, end in sorted(activities, key=lambda a: a[1]):
        if start >= free:
            chosen.append((start, end))
            free = end
    return chosen


if __name__ == "__main__":
    print(select_activities([(1, 4), (3, 5), (0, 6), (5, 7), (3, 8), (5, 9), (6, 10), (8, 11)]))   # [(1, 4), (5, 7), (8, 11)]
