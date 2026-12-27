class Node:
    def __init__(self, key):
        self.key = key
        self.children = []


def link(a, b):
    """Make one tree from two trees of the same degree."""
    if b.key < a.key:
        a, b = b, a
    a.children.append(b)
    return a


def tidy_up(trees):
    """Link trees of the same degree until all degrees are different."""
    seen = {}                                # degree -> the tree that has it
    for tree in trees:
        while len(tree.children) in seen:
            tree = link(seen.pop(len(tree.children)), tree)
        seen[len(tree.children)] = tree
    return list(seen.values())


class LazyBinomialHeap:
    def __init__(self):
        self.trees = []
        self.min = None                      # the root with the smallest key

    def insert(self, key):
        node = Node(key)
        self.trees.append(node)              # nothing is tidied up now
        if self.min is None or key < self.min.key:
            self.min = node

    def smallest(self):
        return self.min.key

    def remove_smallest(self):
        old = self.min
        others = [tree for tree in self.trees if tree is not old]
        self.trees = tidy_up(others + old.children)
        self.min = min(self.trees, key=lambda root: root.key, default=None)
        return old.key

    def merge_with(self, other):
        """Take over all keys of another heap."""
        self.trees += other.trees
        if self.min is None or (other.min and other.min.key < self.min.key):
            self.min = other.min
        other.trees, other.min = [], None


if __name__ == "__main__":
    first, second = LazyBinomialHeap(), LazyBinomialHeap()
    for key in [24, 10, 37]:
        first.insert(key)
    for key in [19, 6]:
        second.insert(key)
    first.merge_with(second)
    print([first.remove_smallest() for _ in range(5)])   # [6, 10, 19, 24, 37]
