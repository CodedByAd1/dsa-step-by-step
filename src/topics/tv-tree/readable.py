from math import inf


class Node:
    """A group of vectors. Only the features that tell them apart matter."""

    def __init__(self, vectors):
        self.vectors = vectors
        self.children = []
        size = len(vectors[0])
        self.same = 0                   # so many features are equal for the whole group
        while self.same < size and len({v[self.same] for v in vectors}) == 1:
            self.same += 1
        if self.same == size:
            return
        f = self.same                   # the first feature in which they differ
        vectors.sort(key=lambda v: v[f])
        self.low, self.high = vectors[0][f], vectors[-1][f]
        if len(vectors) > 2:
            # cut where the largest gap is
            cut = max(range(1, len(vectors)), key=lambda i: vectors[i][f] - vectors[i - 1][f])
            self.children = [Node(vectors[:cut]), Node(vectors[cut:])]

    def bound(self, wanted):
        """No vector of this group can be nearer than this."""
        first = self.vectors[0]
        total = sum(abs(first[i] - wanted[i]) for i in range(self.same))
        if self.same < len(wanted):
            total += max(0, self.low - wanted[self.same], wanted[self.same] - self.high)
        return total


def distance(a, b):
    return sum(abs(x - y) for x, y in zip(a, b))


def nearest(node, wanted, best=(inf, None)):
    """Return the distance and the vector that is nearest to the wanted one."""
    if not node.children:
        return min([best] + [(distance(v, wanted), v) for v in node.vectors])
    for child in sorted(node.children, key=lambda c: c.bound(wanted)):
        if child.bound(wanted) < best[0]:
            best = nearest(child, wanted, best)
    return best


if __name__ == "__main__":
    vectors = [tuple(map(int, v)) for v in ["21735", "21794", "21388", "26102", "85513", "85276", "85271"]]
    print(nearest(Node(vectors), (2, 1, 3, 8, 6)))   # (2, (2, 1, 3, 8, 8))
