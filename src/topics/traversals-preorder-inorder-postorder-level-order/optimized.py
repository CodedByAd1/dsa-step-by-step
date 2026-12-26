class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


# Each traversal keeps its own stack, so even a very deep tree cannot use up the call stack.
def preorder(root):
    found, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            found.append(node.key)
            stack += [node.right, node.left]     # the left child is on top, so it comes first
    return found


def inorder(root):
    found, stack, node = [], [], root
    while node or stack:
        while node:                              # go left as far as possible
            stack.append(node)
            node = node.left
        node = stack.pop()
        found.append(node.key)
        node = node.right
    return found


def postorder(root):
    found, stack = [], [root]
    while stack:
        node = stack.pop()
        if node:
            found.append(node.key)
            stack += [node.left, node.right]
    return found[::-1]                           # node, right, left backwards is left, right, node


def level_order(root):
    found, level = [], [root] if root else []
    while level:
        found += [node.key for node in level]
        level = [child for node in level for child in (node.left, node.right) if child]
    return found


if __name__ == "__main__":
    tree = Node("A", Node("B", Node("D"), Node("E")), Node("C"))
    print(*preorder(tree))         # A B D E C
    print(*inorder(tree))          # D B E A C
    print(*postorder(tree))        # D E B C A
    print(*level_order(tree))      # A B C D E
