class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


class BinarySearchTree:
    def __init__(self):
        self.root = None

    def search(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node

    def insert(self, key):
        if self.root is None:
            self.root = Node(key)
        node = self.root
        while node.key != key:
            if key < node.key:
                if node.left is None:
                    node.left = Node(key)
                node = node.left
            else:
                if node.right is None:
                    node.right = Node(key)
                node = node.right

    def delete(self, key):
        parent, node = None, self.root
        while node and node.key != key:
            parent, node = node, node.left if key < node.key else node.right
        if node is None:
            return
        if node.left and node.right:             # two children: use the next larger key
            parent, larger = node, node.right
            while larger.left:
                parent, larger = larger, larger.left
            node.key = larger.key
            node = larger                        # remove this node instead
        child = node.left or node.right
        if parent is None:
            self.root = child
        elif parent.left is node:
            parent.left = child
        else:
            parent.right = child

    def keys(self):
        """All keys in sorted order."""
        found = []

        def visit(node):
            if node:
                visit(node.left)
                found.append(node.key)
                visit(node.right)

        visit(self.root)
        return found


if __name__ == "__main__":
    tree = BinarySearchTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())                       # [20, 40, 50, 60, 70, 80]
    print(tree.search(40) is not None)       # True
    print(tree.search(30) is not None)       # False
