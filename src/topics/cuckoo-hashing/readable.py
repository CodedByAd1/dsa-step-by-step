def next_prime(n):
    while any(n % d == 0 for d in range(2, int(n ** 0.5) + 1)):
        n += 1
    return n


class HashTable:
    """Two tables. Every key has one place in each, and is in one of them."""

    def __init__(self, m=11):
        self.tables = [[None] * m, [None] * m]
        self.count = 0

    def place(self, key, side):
        m = len(self.tables[0])
        return key % m if side == 0 else key // m % m

    def search(self, key):
        return any(self.tables[side][self.place(key, side)] == key for side in (0, 1))

    def insert(self, key):
        if self.search(key):
            return
        self.count += 1
        homeless = self.settle(key)
        if homeless is not None:
            self.grow(homeless)

    def settle(self, key):
        """Put key in. Return None, or the key that found no place."""
        side = 0
        for _ in range(2 * self.count):
            p = self.place(key, side)
            # Move in, and throw out whoever lives there.
            key, self.tables[side][p] = self.tables[side][p], key
            if key is None:
                return None
            side = 1 - side              # the other key goes to its other place
        return key

    def grow(self, homeless):
        """The keys go round in a circle, so start again with more room."""
        keys = [k for table in self.tables for k in table if k is not None] + [homeless]
        m = len(self.tables[0])
        while homeless is not None:
            m = next_prime(m + 1)
            self.tables = [[None] * m, [None] * m]
            for key in keys:
                homeless = self.settle(key)
                if homeless is not None:
                    break

    def delete(self, key):
        for side in (0, 1):
            p = self.place(key, side)
            if self.tables[side][p] == key:
                self.tables[side][p] = None
                self.count -= 1


if __name__ == "__main__":
    table = HashTable()
    for key in (28, 93, 98, 16, 5, 87):
        table.insert(key)
    table.delete(98)
    print(table.search(28), table.search(98))    # True False
