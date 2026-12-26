from collections import deque


class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


def count(node):
    """How many nodes are there?"""
    return 1 + count(node.left) + count(node.right) if node else 0


def leaves(node):
    """How many nodes have no children?"""
    if node is None:
        return 0
    if node.left is None and node.right is None:
        return 1
    return leaves(node.left) + leaves(node.right)


def height(node):
    """Links on the longest way down. An empty tree has height -1."""
    return 1 + max(height(node.left), height(node.right)) if node else -1


def is_full(node):
    """Does every node have no children or two?"""
    if node is None:
        return True
    if (node.left is None) != (node.right is None):
        return False
    return is_full(node.left) and is_full(node.right)


def is_complete(root):
    """Is there no gap when the places are read level by level?"""
    line, gap = deque([root]), False
    while line:
        node = line.popleft()
        if node is None:
            gap = True
        elif gap:
            return False                 # a node after a gap
        else:
            line.append(node.left)
            line.append(node.right)
    return True


def extended_squares(node):
    """The extended tree has a square in every empty place."""
    return 1 if node is None else extended_squares(node.left) + extended_squares(node.right)


if __name__ == "__main__":
    tree = Node("A", Node("B", Node("D"), Node("E")), Node("C"))
    print(count(tree), leaves(tree), height(tree))      # 5 3 2
    print(is_full(tree), is_complete(tree))             # True True
    print(extended_squares(tree))                       # 6
