from collections import deque


class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


def preorder(node):
    if node is None:
        return []
    return [node.key] + preorder(node.left) + preorder(node.right)


def inorder(node):
    if node is None:
        return []
    return inorder(node.left) + [node.key] + inorder(node.right)


def postorder(node):
    if node is None:
        return []
    return postorder(node.left) + postorder(node.right) + [node.key]


def level_order(root):
    found = []
    queue = deque([root] if root else [])
    while queue:
        node = queue.popleft()
        found.append(node.key)
        if node.left:
            queue.append(node.left)
        if node.right:
            queue.append(node.right)
    return found


if __name__ == "__main__":
    tree = Node("A", Node("B", Node("D"), Node("E")), Node("C"))
    print(*preorder(tree))         # A B D E C
    print(*inorder(tree))          # D B E A C
    print(*postorder(tree))        # D E B C A
    print(*level_order(tree))      # A B C D E
