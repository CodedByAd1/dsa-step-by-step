class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None
        self.height = 1


def height(node):
    return node.height if node else 0


def balance(node):
    return height(node.left) - height(node.right)


def update(node):
    node.height = 1 + max(height(node.left), height(node.right))


def rotate_right(y):
    x = y.left
    y.left = x.right
    x.right = y
    update(y)
    update(x)
    return x                         # x is the new top


def rotate_left(x):
    y = x.right
    x.right = y.left
    y.left = x
    update(x)
    update(y)
    return y                         # y is the new top


def rebalance(node):
    update(node)
    if balance(node) > 1:            # leans left
        if balance(node.left) < 0:
            node.left = rotate_left(node.left)      # LR becomes LL
        return rotate_right(node)    # LL
    if balance(node) < -1:           # leans right
        if balance(node.right) > 0:
            node.right = rotate_right(node.right)   # RL becomes RR
        return rotate_left(node)     # RR
    return node


def insert(node, key):
    """Insert key and return the top of the changed tree."""
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return rebalance(node)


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
    else:                            # two children
        next_node = node.right       # find the next larger key
        while next_node.left:
            next_node = next_node.left
        node.key = next_node.key
        node.right = delete(node.right, next_node.key)
    return rebalance(node)


def search(node, key):
    while node and node.key != key:
        node = node.left if key < node.key else node.right
    return node


if __name__ == "__main__":
    root = None
    for key in [50, 25, 75, 15, 35, 60, 90]:
        root = insert(root, key)
    root = delete(root, 25)
    print(search(root, 35) is not None)   # True
    print(search(root, 25) is not None)   # False
