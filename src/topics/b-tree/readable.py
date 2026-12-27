DEGREE = 5                               # the most children of a node. Try 3 to 6.
MOST = DEGREE - 1                        # keys in one node
LEAST = (DEGREE + 1) // 2 - 1            # the root may have fewer


class Node:
    def __init__(self, keys=(), kids=()):
        self.keys = list(keys)
        self.kids = list(kids)           # empty in a leaf, otherwise one more than keys


def place(node, key):
    """How many keys of node are smaller than key? That is also the child to go to."""
    i = 0
    while i < len(node.keys) and node.keys[i] < key:
        i += 1
    return i


def has(node, i, key):
    return i < len(node.keys) and node.keys[i] == key


def split(parent, i):
    """Child i has too many keys. Split it, and move its middle key up."""
    child, middle = parent.kids[i], DEGREE // 2
    parent.keys.insert(i, child.keys[middle])
    parent.kids.insert(i + 1, Node(child.keys[middle + 1:], child.kids[middle + 1:]))
    child.keys, child.kids = child.keys[:middle], child.kids[:middle + 1]


def put(node, key):
    i = place(node, key)
    if has(node, i, key):
        return
    if not node.kids:
        node.keys.insert(i, key)
        return
    put(node.kids[i], key)
    if len(node.kids[i].keys) > MOST:
        split(node, i)


def repair(parent, i):
    """Child i has too few keys. Borrow one, or join it with a neighbour."""
    child = parent.kids[i]
    if i > 0 and len(parent.kids[i - 1].keys) > LEAST:                       # borrow from the left
        left = parent.kids[i - 1]
        child.keys.insert(0, parent.keys[i - 1])
        parent.keys[i - 1] = left.keys.pop()
        if left.kids:
            child.kids.insert(0, left.kids.pop())
    elif i + 1 < len(parent.kids) and len(parent.kids[i + 1].keys) > LEAST:  # borrow from the right
        right = parent.kids[i + 1]
        child.keys.append(parent.keys[i])
        parent.keys[i] = right.keys.pop(0)
        if right.kids:
            child.kids.append(right.kids.pop(0))
    else:                                                                    # join two children
        i = max(i - 1, 0)
        left, right = parent.kids[i], parent.kids.pop(i + 1)
        left.keys += [parent.keys.pop(i)] + right.keys
        left.kids += right.kids


def remove(node, key):
    i = place(node, key)
    if not node.kids:
        if has(node, i, key):
            node.keys.pop(i)
        return
    if has(node, i, key):                        # the next larger key takes its place
        leaf = node.kids[i + 1]
        while leaf.kids:
            leaf = leaf.kids[0]
        node.keys[i] = key = leaf.keys[0]
        i += 1                                   # and is taken out below
    remove(node.kids[i], key)
    if len(node.kids[i].keys) < LEAST:
        repair(node, i)


def in_order(node):
    """All keys in sorted order."""
    if not node.kids:
        return node.keys[:]
    found = in_order(node.kids[0])
    for key, kid in zip(node.keys, node.kids[1:]):
        found += [key] + in_order(kid)
    return found


class BTree:
    def __init__(self):
        self.root = Node()

    def search(self, key):
        node = self.root
        while True:
            i = place(node, key)
            if has(node, i, key):
                return True
            if not node.kids:
                return False
            node = node.kids[i]

    def insert(self, key):
        put(self.root, key)
        if len(self.root.keys) > MOST:               # the tree grows at the top
            self.root = Node(kids=[self.root])
            split(self.root, 0)

    def delete(self, key):
        remove(self.root, key)
        if not self.root.keys and self.root.kids:    # the root is used up
            self.root = self.root.kids[0]

    def keys(self):
        return in_order(self.root)


if __name__ == "__main__":
    tree = BTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())             # [20, 40, 50, 60, 70, 80]
    print(tree.search(40))         # True
    print(tree.search(30))         # False
