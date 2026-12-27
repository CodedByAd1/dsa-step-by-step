class Bucket:
    def __init__(self, depth):
        self.depth = depth               # how many bits all its keys share
        self.keys = []


class ExtendibleHash:
    ROOM = 3                             # keys in one bucket
    DEEPEST = 20                         # after that a bucket may hold more

    def __init__(self):
        self.depth = 1                   # how many bits the index looks at
        self.index = [Bucket(1), Bucket(1)]

    def bucket(self, key):
        return self.index[key % 2 ** self.depth]    # the last bits of key

    def search(self, key):
        return key in self.bucket(key).keys

    def insert(self, key):
        if self.search(key):
            return
        while len(self.bucket(key).keys) >= self.ROOM and self.bucket(key).depth < self.DEEPEST:
            self.split(self.bucket(key))
        self.bucket(key).keys.append(key)

    def split(self, full):
        if full.depth == self.depth:
            self.index += self.index     # both halves point to the same buckets
            self.depth += 1
        bit = 2 ** full.depth            # the next bit tells the halves apart
        halves = [Bucket(full.depth + 1), Bucket(full.depth + 1)]
        for key in full.keys:
            halves[key // bit % 2].keys.append(key)
        for i, bucket in enumerate(self.index):
            if bucket is full:
                self.index[i] = halves[i // bit % 2]


if __name__ == "__main__":
    table = ExtendibleHash()
    for key in (12, 5, 30, 48, 26):
        table.insert(key)
    print([bucket.keys for bucket in table.index])    # [[12, 48], [5], [30, 26], [5]]
    print(table.search(48), table.search(50))         # True False
