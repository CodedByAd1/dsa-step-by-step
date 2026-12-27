from heapq import heappop, heappush


class Heap:
    """Knows the smallest key at once, but nothing about the order of the others."""

    def __init__(self):
        self.a = []

    def insert(self, key):
        heappush(self.a, key)

    def remove_smallest(self):
        return heappop(self.a)

    def search(self, key):
        """Return whether the key is there, and how many keys were looked at."""
        for looked, other in enumerate(self.a, start=1):
            if other == key:
                return True, looked
        return False, len(self.a)


class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


class SearchTree:
    """Smaller keys are on the left, the others on the right."""

    def __init__(self):
        self.root = None

    def insert(self, key):
        if self.root is None:
            self.root = Node(key)
            return
        node = self.root
        while True:
            side = "left" if key < node.key else "right"
            if getattr(node, side) is None:
                setattr(node, side, Node(key))
                return
            node = getattr(node, side)

    def remove_smallest(self):
        parent, node = None, self.root
        while node.left:
            parent, node = node, node.left
        if parent:
            parent.left = node.right
        else:
            self.root = node.right
        return node.key

    def search(self, key):
        """Return whether the key is there, and how many keys were looked at."""
        looked, node = 0, self.root
        while node:
            looked += 1
            if key == node.key:
                return True, looked
            node = node.left if key < node.key else node.right
        return False, looked


if __name__ == "__main__":
    heap, tree = Heap(), SearchTree()
    for key in [42, 20, 66, 11, 31, 55, 78, 25, 37, 60]:
        heap.insert(key)
        tree.insert(key)
    print(heap.search(37), tree.search(37))              # (True, 9) (True, 4)
    print(heap.remove_smallest(), tree.remove_smallest())   # 11 11
