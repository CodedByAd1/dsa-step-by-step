import math
import random


def sample(stream, k):
    """Like the simple version, but it calculates how many items to skip."""
    stream = iter(stream)
    kept = [item for _, item in zip(range(k), stream)]
    if len(kept) < k:
        return kept                         # the stream was shorter than k
    # Imagine a random number for each item. The k smallest are kept, and w is the largest of them.
    w = random_above_0() ** (1 / k)
    while True:
        skip = math.floor(math.log(random_above_0()) / math.log1p(-w))
        for _ in range(skip):
            if next(stream, None) is None:
                return kept
        item = next(stream, None)
        if item is None:
            return kept
        kept[random.randrange(k)] = item
        w *= random_above_0() ** (1 / k)


def random_above_0():
    return 1 - random.random()              # never 0, because log(0) does not exist


if __name__ == "__main__":
    random.seed(1)
    print(sample(range(1, 101), 5))         # [69, 29, 13, 26, 23]
