def set_cover(sets):
    """Choose sets that hold all numbers together. Returns the places of the chosen sets."""
    missing = set().union(*sets)
    chosen = []
    while missing:
        best = max(range(len(sets)), key=lambda i: len(missing & sets[i]))
        chosen.append(best)
        missing -= sets[best]
    return chosen


if __name__ == "__main__":
    print(set_cover([{1, 2, 3, 4}, {5, 6, 7, 8}, {2, 3, 4, 5, 6, 7}, {1, 8}]))      # [2, 3]
    print(set_cover([{1, 2}, {3, 4}, {5, 6}, {1, 3, 5}, {2, 4, 6}]))                # [3, 4]
