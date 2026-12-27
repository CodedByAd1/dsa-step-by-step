class BloomFilter:
    """Remembers which keys were added, without storing the keys."""

    # Each pair (a, b) makes another hash function.
    RULES = [(3, 7), (17, 29), (58, 11)]

    def __init__(self, size=16):
        self.bits = [0] * size

    def places(self, key):
        return [(a * key + b) % 101 % len(self.bits) for a, b in self.RULES]

    def add(self, key):
        for p in self.places(key):
            self.bits[p] = 1

    def check(self, key):
        """False is always right. True only means probably."""
        return all(self.bits[p] for p in self.places(key))


if __name__ == "__main__":
    seen = BloomFilter()
    for key in (48, 15, 72):
        seen.add(key)
    print(seen.check(48), seen.check(50), seen.check(52))
    # True False True: the last one is wrong, because 52 was never added
