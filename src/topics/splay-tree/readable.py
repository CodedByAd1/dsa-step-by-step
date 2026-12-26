class Node:
    def __init__(self, key, parent):
        self.key = key
        self.parent = parent
        self.left = None
        self.right = None


class SplayTree:
    def __init__(self):
        self.root = None

    def rotate_up(self, node):
        """One rotation. node goes up, and its parent becomes its child."""
        parent = node.parent
        grand = parent.parent
        if parent.left is node:
            middle, node.right = node.right, parent
            parent.left = middle
        else:
            middle, node.left = node.left, parent
            parent.right = middle
        if middle:
            middle.parent = parent
        parent.parent, node.parent = node, grand
        if grand is None:
            self.root = node
        elif grand.left is parent:
            grand.left = node
        else:
            grand.right = node

    def splay(self, node):
        """Rotate node up until it is the root."""
        while node.parent:
            parent = node.parent
            grand = parent.parent
            if grand is None:
                self.rotate_up(node)
            elif (parent.left is node) == (grand.left is parent):
                self.rotate_up(parent)           # both on the same side: the parent goes first
                self.rotate_up(node)
            else:
                self.rotate_up(node)
                self.rotate_up(node)

    def last_node(self, key):
        """The node with key, or the last node on the way to its place."""
        last, node = None, self.root
        while node:
            last = node
            if node.key == key:
                break
            node = node.left if key < node.key else node.right
        return last

    def search(self, key):
        node = self.last_node(key)
        if node is None:
            return None
        self.splay(node)
        return node if node.key == key else None

    def insert(self, key):
        parent = self.last_node(key)
        if parent is None:
            self.root = Node(key, None)
        elif parent.key == key:
            self.splay(parent)
        else:
            node = Node(key, parent)
            if key < parent.key:
                parent.left = node
            else:
                parent.right = node
            self.splay(node)

    def delete(self, key):
        if self.search(key) is None:             # this also makes the node the root
            return
        left, right = self.root.left, self.root.right
        for side in (left, right):
            if side:
                side.parent = None
        self.root = left or right
        if left and right:
            largest = left
            while largest.right:
                largest = largest.right
            self.splay(largest)                  # it has no right child now
            largest.right, right.parent = right, largest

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
    tree = SplayTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())                       # [20, 40, 50, 60, 70, 80]
    print(tree.search(40) is not None)       # True
    print(tree.search(30) is not None)       # False
