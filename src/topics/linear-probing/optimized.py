class HashTable:
    """Linear probing that leaves no marks when a key is deleted."""

    def __init__(self, m=11):
        self.places = [None] * m
        self.count = 0

    def spot(self, key):
        """Return the place of key, or the empty place where it belongs."""
        p = key % len(self.places)
        while self.places[p] is not None and self.places[p] != key:
            p += 1
            if p == len(self.places):        # faster than another %
                p = 0
        return p

    def insert(self, key):
        """Return False if there is no place for key."""
        p = self.spot(key)
        if self.places[p] is None:
            if self.count == len(self.places) - 1:
                return False                 # one place stays empty, so every search ends
            self.places[p] = key
            self.count += 1
        return True

    def search(self, key):
        return self.places[self.spot(key)] is not None

    def delete(self, key):
        m = len(self.places)
        gap = self.spot(key)
        if self.places[gap] is None:
            return
        self.count -= 1
        # Close the gap: move back every later key that may stand there.
        # No marks pile up, so searches stay short.
        p = gap
        while True:
            p = (p + 1) % m
            if self.places[p] is None:
                break
            home = self.places[p] % m
            if (p - home) % m >= (p - gap) % m:
                self.places[gap] = self.places[p]
                gap = p
        self.places[gap] = None


if __name__ == "__main__":
    table = HashTable()
    for key in (48, 72, 15, 61, 93, 26):
        table.insert(key)
    table.delete(15)
    print(table.search(26), table.search(15))    # True False
