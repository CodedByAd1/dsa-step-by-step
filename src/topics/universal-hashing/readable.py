from random import randint

P = 2_147_483_647                        # a prime larger than every key


class UniversalHash:
    """A rule chosen at random. Any two keys collide with a chance of at most 1 / m."""

    def __init__(self, m):
        self.m = m
        self.a = randint(1, P - 1)
        self.b = randint(0, P - 1)

    def __call__(self, key):
        return (self.a * key + self.b) % P % self.m


def collisions(keys, place):
    """Count the pairs of keys that share a place."""
    return sum(place(x) == place(y) for i, x in enumerate(keys) for y in keys[:i])


if __name__ == "__main__":
    keys = [11 * i for i in range(1, 9)]              # the worst keys for key % 11
    print(collisions(keys, lambda key: key % 11))     # 28, every pair
    tries = [collisions(keys, UniversalHash(11)) for _ in range(2000)]
    print(sum(tries) / 2000 < 4)                      # True, the average is about 2.5
