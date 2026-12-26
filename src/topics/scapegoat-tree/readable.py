import math


class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def count(node):
    return 1 + count(node.left) + count(node.right) if node else 0


def rebuild(top):
    """Give the nodes below top, and top itself, the lowest possible shape."""
    nodes = []

    def visit(node):                     # write the nodes down in sorted order
        if node:
            visit(node.left)
            nodes.append(node)
            visit(node.right)

    def build(low, high):                # the middle node is the root of its part
        if low == high:
            return None
        middle = (low + high) // 2
        node = nodes[middle]
        node.left = build(low, middle)
        node.right = build(middle + 1, high)
        return node

    visit(top)
    return build(0, len(nodes))


class ScapegoatTree:
    def __init__(self):
        self.root = None
        self.size = 0
        self.largest = 0                 # the largest size since the whole tree was rebuilt

    def search(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node

    def hang(self, parent, node):
        """Put node below parent, on the side where its key belongs."""
        if parent is None:
            self.root = node
        elif node.key < parent.key:
            parent.left = node
        else:
            parent.right = node

    def insert(self, key):
        way, node = [], self.root        # way = the nodes above the new one
        while node:
            if node.key == key:
                return
            way.append(node)
            node = node.left if key < node.key else node.right
        node = Node(key)
        self.hang(way[-1] if way else None, node)
        self.size += 1
        self.largest = max(self.largest, self.size)
        if len(way) <= math.log(self.size, 1.5):
            return
        while True:                      # too deep: find the node that is out of balance
            parent = way.pop()
            if 3 * count(node) > 2 * count(parent):
                break
            node = parent
        self.hang(way[-1] if way else None, rebuild(parent))

    def delete(self, key):
        if self.search(key) is None:
            return
        self.root = cut(self.root, key)
        self.size -= 1
        if 3 * self.size < 2 * self.largest:
            self.root = rebuild(self.root)
            self.largest = self.size


def cut(node, key):
    """Take key out as in any search tree. Return the top of the changed tree."""
    if key < node.key:
        node.left = cut(node.left, key)
    elif key > node.key:
        node.right = cut(node.right, key)
    elif node.left is None or node.right is None:
        return node.left or node.right
    else:
        larger = node.right
        while larger.left:
            larger = larger.left
        node.key = larger.key
        node.right = cut(node.right, larger.key)
    return node


def keys(node):
    """All keys in sorted order."""
    return keys(node.left) + [node.key] + keys(node.right) if node else []


if __name__ == "__main__":
    tree = ScapegoatTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(keys(tree.root))                   # [20, 40, 50, 60, 70, 80]
    print(tree.search(40) is not None)       # True
    print(tree.search(30) is not None)       # False
