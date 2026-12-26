MOST = 3                                 # keys in one node


class Node:
    def __init__(self, key):
        self.keys = [key]
        self.links = [None, None]        # always one more link than keys


def place(node, key):
    """How many keys of node are smaller than key? That is also the link to follow."""
    i = 0
    while i < len(node.keys) and node.keys[i] < key:
        i += 1
    return i


class MultiWayTree:
    def __init__(self):
        self.root = None

    def search(self, key):
        node = self.root
        while node:
            i = place(node, key)
            if i < len(node.keys) and node.keys[i] == key:
                return True
            node = node.links[i]
        return False

    def insert(self, key):
        if self.root is None:
            self.root = Node(key)
        node = self.root
        while True:
            i = place(node, key)
            if i < len(node.keys) and node.keys[i] == key:
                return
            if node.links[i] is None:
                if len(node.keys) < MOST:            # there is room in this node
                    node.keys.insert(i, key)
                    node.links.insert(i, None)
                    return
                node.links[i] = Node(key)
            node = node.links[i]

    def delete(self, key):
        self.root = remove(self.root, key)

    def keys(self):
        return in_order(self.root)


def remove(node, key):
    """Take key out of the tree below node. Return what is left of that tree."""
    if node is None:
        return None
    i = place(node, key)
    if i == len(node.keys) or node.keys[i] != key:
        node.links[i] = remove(node.links[i], key)
    elif node.links[i] and node.links[i + 1]:        # nodes on both sides
        node.keys[i] = largest(node.links[i])
        node.links[i] = remove(node.links[i], node.keys[i])
    else:
        node.keys.pop(i)
        node.links.pop(i + 1 if node.links[i] else i)
    return node if node.keys else node.links[0]


def largest(node):
    while node.links[-1]:
        node = node.links[-1]
    return node.keys[-1]


def in_order(node):
    """All keys in sorted order."""
    if node is None:
        return []
    found = in_order(node.links[0])
    for key, link in zip(node.keys, node.links[1:]):
        found += [key] + in_order(link)
    return found


if __name__ == "__main__":
    tree = MultiWayTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())             # [20, 40, 50, 60, 70, 80]
    print(tree.search(40))         # True
    print(tree.search(30))         # False
