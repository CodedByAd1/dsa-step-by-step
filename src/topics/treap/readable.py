import random


class Node:
    def __init__(self, key):
        self.key = key
        self.priority = random.random()
        self.left = None
        self.right = None


def rotate_right(y):
    x = y.left
    y.left = x.right
    x.right = y
    return x                             # x is the new top


def rotate_left(x):
    y = x.right
    x.right = y.left
    y.left = x
    return y                             # y is the new top


def insert(node, key):
    """Insert key and return the top of the changed tree."""
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
        if node.left.priority > node.priority:
            return rotate_right(node)
    elif key > node.key:
        node.right = insert(node.right, key)
        if node.right.priority > node.priority:
            return rotate_left(node)
    return node


def delete(node, key):
    """Delete key and return the top of the changed tree."""
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    elif node.left is None:
        return node.right
    elif node.right is None:
        return node.left
    elif node.left.priority > node.right.priority:
        node = rotate_right(node)        # the child goes up, the node with key goes down
        node.right = delete(node.right, key)
    else:
        node = rotate_left(node)
        node.left = delete(node.left, key)
    return node


def search(node, key):
    while node and node.key != key:
        node = node.left if key < node.key else node.right
    return node


def keys(node):
    """All keys in sorted order."""
    return keys(node.left) + [node.key] + keys(node.right) if node else []


if __name__ == "__main__":
    root = None
    for key in [50, 30, 70, 20, 40, 60, 80]:
        root = insert(root, key)
    root = delete(root, 30)
    print(keys(root))                        # [20, 40, 50, 60, 70, 80]
    print(search(root, 40) is not None)      # True
    print(search(root, 30) is not None)      # False
