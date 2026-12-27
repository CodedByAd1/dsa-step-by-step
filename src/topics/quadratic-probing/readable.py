EMPTY = None
DELETED = "deleted"                      # a mark, so that searches go on


class HashTable:
    """If a place is taken, try 1, 4, 9, 16 ... places further on."""

    def __init__(self, m=11):
        self.places = [EMPTY] * m

    def find(self, key):
        """Return the place of key, or -1, and the first place a new key may use."""
        m = len(self.places)
        free = -1
        for i in range(m // 2 + 1):
            p = (key + i * i) % m
            if self.places[p] == key:
                return p, free
            if self.places[p] is EMPTY:
                return -1, p if free < 0 else free
            if self.places[p] is DELETED and free < 0:
                free = p
        return -1, free

    def insert(self, key):
        """Return False if there is no place for key."""
        found, free = self.find(key)
        if found >= 0:
            return True
        if free < 0:
            return False
        self.places[free] = key
        return True

    def search(self, key):
        return self.find(key)[0] >= 0

    def delete(self, key):
        found, _ = self.find(key)
        if found >= 0:
            self.places[found] = DELETED


if __name__ == "__main__":
    table = HashTable()
    for key in (48, 72, 15, 61, 93, 26):
        table.insert(key)
    table.delete(15)
    print(table.search(26), table.search(15))    # True False
