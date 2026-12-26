class DisjointSets:
    def __init__(self, n):
        self.parent = list(range(n))         # every item is the root of its own set
        self.size = [1] * n

    def find(self, x):
        """Return the root of the set that holds x."""
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[x] != root:        # point every node on the way at the root
            self.parent[x], x = root, self.parent[x]
        return root

    def union(self, x, y):
        """Join the sets of x and y. Return False if they were already one set."""
        a, b = self.find(x), self.find(y)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a                   # the smaller tree goes below the larger one
        self.size[a] += self.size[b]
        return True


if __name__ == "__main__":
    sets = DisjointSets(6)
    sets.union(0, 1)
    sets.union(2, 3)
    sets.union(1, 3)
    print(sets.find(0) == sets.find(2))      # True
    print(sets.find(0) == sets.find(4))      # False
    print(sets.union(0, 3))                  # False
