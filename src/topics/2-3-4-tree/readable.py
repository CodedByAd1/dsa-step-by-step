class Node:
    def __init__(self, keys=(), kids=()):
        self.keys = list(keys)           # 1, 2 or 3 keys in sorted order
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
    """Split child i, which has 3 keys. Its middle key goes up."""
    child = parent.kids[i]
    parent.keys.insert(i, child.keys[1])
    parent.kids.insert(i + 1, Node(child.keys[2:], child.kids[2:]))
    child.keys, child.kids = child.keys[:1], child.kids[:2]


def join(parent, i):
    """Join children i and i + 1, with the key between them."""
    left, right = parent.kids[i], parent.kids.pop(i + 1)
    left.keys += [parent.keys.pop(i)] + right.keys
    left.kids += right.kids
    return left


def grow(parent, i):
    """Return child i, after making sure that it has 2 keys or more."""
    child = parent.kids[i]
    if len(child.keys) > 1:
        return child
    if i > 0 and len(parent.kids[i - 1].keys) > 1:                       # borrow from the left
        left = parent.kids[i - 1]
        child.keys.insert(0, parent.keys[i - 1])
        parent.keys[i - 1] = left.keys.pop()
        if left.kids:
            child.kids.insert(0, left.kids.pop())
        return child
    if i + 1 < len(parent.kids) and len(parent.kids[i + 1].keys) > 1:    # borrow from the right
        right = parent.kids[i + 1]
        child.keys.append(parent.keys[i])
        parent.keys[i] = right.keys.pop(0)
        if right.kids:
            child.kids.append(right.kids.pop(0))
        return child
    return join(parent, i - 1 if i > 0 else i)


def remove(node, key):
    """Take key out of the tree below node. Only the root may have a single key here."""
    i = place(node, key)
    if not node.kids:
        if has(node, i, key):
            node.keys.pop(i)
    elif not has(node, i, key):
        remove(grow(node, i), key)
    elif len(node.kids[i].keys) > 1:                 # the next smaller key takes its place
        node.keys[i] = largest(node.kids[i])
        remove(node.kids[i], node.keys[i])
    elif len(node.kids[i + 1].keys) > 1:             # the next larger key takes its place
        node.keys[i] = smallest(node.kids[i + 1])
        remove(node.kids[i + 1], node.keys[i])
    else:
        remove(join(node, i), key)


def largest(node):
    while node.kids:
        node = node.kids[-1]
    return node.keys[-1]


def smallest(node):
    while node.kids:
        node = node.kids[0]
    return node.keys[0]


def in_order(node):
    """All keys in sorted order."""
    if not node.kids:
        return node.keys[:]
    found = in_order(node.kids[0])
    for key, kid in zip(node.keys, node.kids[1:]):
        found += [key] + in_order(kid)
    return found


class Tree234:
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
        if len(self.root.keys) == 3:                 # the tree grows at the top
            self.root = Node(kids=[self.root])
            split(self.root, 0)
        node = self.root
        while True:
            i = place(node, key)
            if has(node, i, key):
                return
            if not node.kids:
                node.keys.insert(i, key)             # a leaf, and it has room
                return
            if len(node.kids[i].keys) == 3:
                split(node, i)                       # now look at this node again
            else:
                node = node.kids[i]

    def delete(self, key):
        remove(self.root, key)
        if not self.root.keys and self.root.kids:    # the root is used up
            self.root = self.root.kids[0]

    def keys(self):
        return in_order(self.root)


if __name__ == "__main__":
    tree = Tree234()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())             # [20, 40, 50, 60, 70, 80]
    print(tree.search(40))         # True
    print(tree.search(30))         # False
