class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


def to_array(root):
    """Store the tree in an array. None marks a place without a node."""
    array = []

    def store(node, i):
        if node is None:
            return
        while len(array) <= i:
            array.append(None)
        array[i] = node.key
        store(node.left, 2 * i + 1)
        store(node.right, 2 * i + 2)

    store(root, 0)
    return array


def to_nodes(array, i=0):
    """Build linked nodes from the array, starting at place i."""
    if i >= len(array) or array[i] is None:
        return None
    return Node(array[i], to_nodes(array, 2 * i + 1), to_nodes(array, 2 * i + 2))


def parent(array, i):
    return array[(i - 1) // 2] if i > 0 else None       # the root has no parent


if __name__ == "__main__":
    tree = Node(50, Node(30, Node(20), Node(40)), Node(70, None, Node(80)))
    array = to_array(tree)
    print(array)                                  # [50, 30, 70, 20, 40, None, 80]
    print(parent(array, 4))                       # 30
    print(to_array(to_nodes(array)) == array)     # True
