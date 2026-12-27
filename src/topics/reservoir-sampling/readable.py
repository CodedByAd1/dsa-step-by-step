import random


def sample(stream, k):
    """Choose k items from a stream of unknown length. Each item has the same chance."""
    kept = []
    for i, item in enumerate(stream):
        if i < k:
            kept.append(item)               # there is still room
        else:
            j = random.randint(0, i)
            if j < k:
                kept[j] = item              # the new item replaces an old one
    return kept


if __name__ == "__main__":
    random.seed(1)                          # leave this out for a new sample each time
    print(sample(range(1, 101), 5))         # [38, 56, 3, 98, 78]
