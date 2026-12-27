DEGREE = 4                               # the most children of a node. Try 3 to 6.
MOST = DEGREE - 1                        # keys in one node


class Node:
    def __init__(self, keys=(), kids=(), next_leaf=None):
        self.keys = list(keys)           # in a leaf the real keys, above it only guides
        self.kids = list(kids)           # empty in a leaf
        self.next = next_leaf


def child_for(node, key):
    """Which child leads to key? Keys from a guide on are to its right."""
    i = 0
    while i < len(node.keys) and node.keys[i] <= key:
        i += 1
    return i


def split(parent, i):
    """Child i has too many keys. Split it in two."""
    child, middle = parent.kids[i], DEGREE // 2
    up = child.keys[middle]
    if child.kids:                                           # the middle guide moves up
        right = Node(child.keys[middle + 1:], child.kids[middle + 1:])
        child.kids = child.kids[:middle + 1]
    else:                                                    # a copy of the middle key goes up
        right = Node(child.keys[middle:], next_leaf=child.next)
        child.next = right
    child.keys = child.keys[:middle]
    parent.keys.insert(i, up)
    parent.kids.insert(i + 1, right)


def put(node, key):
    if not node.kids:
        if key not in node.keys:
            node.keys = sorted(node.keys + [key])
        return
    i = child_for(node, key)
    put(node.kids[i], key)
    if len(node.kids[i].keys) > MOST:
        split(node, i)


def least(node):
    return (DEGREE + 1) // 2 - 1 if node.kids else DEGREE // 2


def remove(node, key):
    if not node.kids:
        if key in node.keys:
            node.keys.remove(key)
        return
    i = child_for(node, key)
    remove(node.kids[i], key)
    if len(node.kids[i].keys) < least(node.kids[i]):
        repair(node, i)


def repair(parent, i):
    """Child i has too few keys. Borrow one, or join it with a neighbour."""
    child = parent.kids[i]
    if i > 0 and len(parent.kids[i - 1].keys) > least(child):                       # borrow from the left
        left = parent.kids[i - 1]
        if child.kids:
            child.keys.insert(0, parent.keys[i - 1])
            child.kids.insert(0, left.kids.pop())
            parent.keys[i - 1] = left.keys.pop()
        else:
            child.keys.insert(0, left.keys.pop())
            parent.keys[i - 1] = child.keys[0]
    elif i + 1 < len(parent.kids) and len(parent.kids[i + 1].keys) > least(child):  # borrow from the right
        right = parent.kids[i + 1]
        if child.kids:
            child.keys.append(parent.keys[i])
            child.kids.append(right.kids.pop(0))
            parent.keys[i] = right.keys.pop(0)
        else:
            child.keys.append(right.keys.pop(0))
            parent.keys[i] = right.keys[0]
    else:                                                                           # join two children
        i = max(i - 1, 0)
        left, right = parent.kids[i], parent.kids.pop(i + 1)
        guide = parent.keys.pop(i)
        left.keys += [guide] + right.keys if left.kids else right.keys
        left.kids += right.kids
        left.next = right.next


class BPlusTree:
    def __init__(self):
        self.root = Node()

    def leaf_for(self, key):
        node = self.root
        while node.kids:
            node = node.kids[child_for(node, key)]
        return node

    def search(self, key):
        return key in self.leaf_for(key).keys

    def insert(self, key):
        put(self.root, key)
        if len(self.root.keys) > MOST:               # the tree grows at the top
            self.root = Node(kids=[self.root])
            split(self.root, 0)

    def delete(self, key):
        remove(self.root, key)
        if not self.root.keys and self.root.kids:    # the root is used up
            self.root = self.root.kids[0]

    def keys_from(self, key):
        """All keys from key on, in sorted order. The leaves are linked, so this never goes back up."""
        found, leaf = [], self.leaf_for(key)
        while leaf:
            found += [k for k in leaf.keys if k >= key]
            leaf = leaf.next
        return found


if __name__ == "__main__":
    tree = BPlusTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys_from(45))      # [50, 60, 70, 80]
    print(tree.search(40))         # True
    print(tree.search(30))         # False
