def next_prime(n):
    while any(n % d == 0 for d in range(2, int(n ** 0.5) + 1)):
        n += 1
    return n


class HashTable:
    """Linear probing in a table that grows before it gets too full."""

    LIMIT = 0.7

    def __init__(self):
        self.places = [None] * 5
        self.count = 0

    def spot(self, key):
        """Return the place of key, or the empty place where it belongs."""
        p = key % len(self.places)
        while self.places[p] is not None and self.places[p] != key:
            p = (p + 1) % len(self.places)
        return p

    def insert(self, key):
        if self.search(key):
            return
        if (self.count + 1) / len(self.places) > self.LIMIT:
            self.rehash()
        self.places[self.spot(key)] = key
        self.count += 1

    def rehash(self):
        old = self.places
        self.places = [None] * next_prime(2 * len(old))
        for key in old:
            if key is not None:
                self.places[self.spot(key)] = key    # the place depends on the new size

    def search(self, key):
        return self.places[self.spot(key)] is not None


if __name__ == "__main__":
    table = HashTable()
    for key in (37, 12, 22, 48):
        table.insert(key)
        print(len(table.places), end=" ")            # 5 5 5 11
    print(table.search(48), table.search(15))        # True False
