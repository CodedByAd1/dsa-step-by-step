class Ancestors:
    """Answers many questions about one tree. Each answer takes only O(log n) steps."""

    def __init__(self, parent):
        """parent[v] is the parent of node v. Node 0 is the root, and parents come before children."""
        n = len(parent)
        self.depth = [0] * n
        for v in range(1, n):
            self.depth[v] = self.depth[parent[v]] + 1
        # up[k][v] is the node 2^k levels above v. Above the root there is only the root.
        self.up = [[0] + parent[1:]]
        while 2 ** len(self.up) < n:
            half = self.up[-1]
            self.up.append([half[half[v]] for v in range(n)])

    def lca(self, a, b):
        if self.depth[a] < self.depth[b]:
            a, b = b, a
        for k, up in enumerate(self.up):             # climb the difference in jumps of 1, 2, 4, ...
            if (self.depth[a] - self.depth[b]) >> k & 1:
                a = up[a]
        if a == b:
            return a
        for up in reversed(self.up):                 # large jumps first, while they do not meet
            if up[a] != up[b]:
                a, b = up[a], up[b]
        return self.up[0][a]


if __name__ == "__main__":
    names = "ABCDEF"
    tree = Ancestors([-1, 0, 0, 1, 1, 3])
    print(names[tree.lca(5, 4)])     # B
    print(names[tree.lca(5, 2)])     # A
