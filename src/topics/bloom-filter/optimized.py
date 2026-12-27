from hashlib import blake2b
from math import ceil, log


class BloomFilter:
    """Remembers which keys were added, in about 10 bits for each key."""

    def __init__(self, keys, wrong=0.01):
        # The best sizes for this many keys and this chance of a wrong yes.
        self.size = max(8, ceil(-keys * log(wrong) / log(2) ** 2))
        self.rounds = max(1, round(self.size / max(1, keys) * log(2)))
        self.bits = bytearray(self.size // 8 + 1)       # 8 bits in one byte

    def places(self, key):
        # One good hash gives two numbers, and these make all the places.
        digest = blake2b(repr(key).encode(), digest_size=16).digest()
        first = int.from_bytes(digest[:8], "big")
        step = int.from_bytes(digest[8:], "big") | 1
        return ((first + i * step) % self.size for i in range(self.rounds))

    def add(self, key):
        for p in self.places(key):
            self.bits[p >> 3] |= 1 << (p & 7)

    def check(self, key):
        """False is always right. True only means probably."""
        return all(self.bits[p >> 3] >> (p & 7) & 1 for p in self.places(key))


if __name__ == "__main__":
    seen = BloomFilter(keys=1000)
    for key in range(1000):
        seen.add(key)
    print(all(seen.check(key) for key in range(1000)))              # True, it never forgets
    wrong = sum(seen.check(key) for key in range(1000, 11000))
    print(wrong < 300)                                              # True, about 100 of 10000 are wrong
