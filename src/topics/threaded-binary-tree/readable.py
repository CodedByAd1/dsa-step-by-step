class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right
        self.left_is_thread = False
        self.right_is_thread = False


def add_threads(root):
    """Fill the empty links with threads to the neighbours in inorder."""
    before = None

    def visit(node):
        nonlocal before
        if node.left:
            visit(node.left)
        else:
            node.left, node.left_is_thread = before, True
        if before and before.right is None:
            before.right, before.right_is_thread = node, True
        before = node
        if node.right:
            visit(node.right)

    if root:
        visit(root)
        before.right_is_thread = True        # the last thread leads nowhere


def leftmost(node):
    while node.left and not node.left_is_thread:
        node = node.left
    return node


def inorder(root):
    """Walk through the tree without recursion and without a stack."""
    found = []
    node = leftmost(root) if root else None
    while node:
        found.append(node.key)
        node = node.right if node.right_is_thread else leftmost(node.right)
    return found


if __name__ == "__main__":
    tree = Node(50, Node(30, Node(20), Node(40)), Node(70, Node(60), Node(80)))
    add_threads(tree)
    print(inorder(tree))             # [20, 30, 40, 50, 60, 70, 80]
