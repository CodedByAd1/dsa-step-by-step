class Node:
    def __init__(self, value):
        self.value = value
        self.left = None
        self.right = None


def tree_sort(a):
    """Sort a in place."""
    root = None
    for value in a:
        root = insert(root, value)
    a.clear()
    walk(root, a)


def insert(node, value):
    """Add value below node and return the top of that part."""
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = insert(node.left, value)
    else:                            # equal numbers go right, so they keep their order
        node.right = insert(node.right, value)
    return node


def walk(node, out):
    """Write the numbers below node to out, smallest first."""
    if node is not None:
        walk(node.left, out)
        out.append(node.value)
        walk(node.right, out)


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    tree_sort(numbers)
    print(numbers)                   # [8, 17, 25, 42, 68, 91]
