class DisjointSets:
    def __init__(self, n):
        # One list instead of two: the parent of an item, or minus the size of the set for a root.
        self.link = [-1] * n

    def find(self, x):
        """Return the root of the set that holds x."""
        link = self.link
        while link[x] >= 0:
            above = link[x]
            if link[above] >= 0:             # skip one node, so the way is half as long next time
                link[x] = link[above]
            x = link[x]
        return x

    def union(self, x, y):
        """Join the sets of x and y. Return False if they were already one set."""
        a, b = self.find(x), self.find(y)
        if a == b:
            return False
        if self.link[a] > self.link[b]:      # a has the smaller set
            a, b = b, a
        self.link[a] += self.link[b]
        self.link[b] = a
        return True


if __name__ == "__main__":
    sets = DisjointSets(6)
    sets.union(0, 1)
    sets.union(2, 3)
    sets.union(1, 3)
    print(sets.find(0) == sets.find(2))      # True
    print(sets.find(0) == sets.find(4))      # False
    print(sets.union(0, 3))                  # False
