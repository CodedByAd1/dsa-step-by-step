class Node:
    def __init__(self, key, parent):
        self.key = key
        self.parent = parent
        self.left = None
        self.right = None
        self.red = True                  # every new node starts red


def is_red(node):
    return node is not None and node.red         # an empty place counts as black


class RedBlackTree:
    def __init__(self):
        self.root = None

    def search(self, key):
        node = self.root
        while node and node.key != key:
            node = node.left if key < node.key else node.right
        return node

    def replace(self, old, new):
        """Hang new in the place where old is now."""
        parent = old.parent
        if parent is None:
            self.root = new
        elif parent.left is old:
            parent.left = new
        else:
            parent.right = new
        if new:
            new.parent = parent

    def rotate_up(self, node):
        """One rotation. node goes up, and its parent becomes its child."""
        parent = node.parent
        self.replace(parent, node)
        if parent.left is node:
            middle, node.right = node.right, parent
            parent.left = middle
        else:
            middle, node.left = node.left, parent
            parent.right = middle
        parent.parent = node
        if middle:
            middle.parent = parent

    def insert(self, key):
        parent, node = None, self.root
        while node:
            if node.key == key:
                return
            parent, node = node, node.left if key < node.key else node.right
        node = Node(key, parent)
        if parent is None:
            self.root = node
        elif key < parent.key:
            parent.left = node
        else:
            parent.right = node

        while is_red(node.parent):                       # two red nodes in a row
            parent = node.parent
            grand = parent.parent
            uncle = grand.right if grand.left is parent else grand.left
            if is_red(uncle):
                parent.red = uncle.red = False
                grand.red = True
                node = grand                             # look again two levels higher
            else:
                if (parent.left is node) != (grand.left is parent):
                    self.rotate_up(node)                 # bring the red pair into one line
                    parent = node
                self.rotate_up(parent)
                parent.red, grand.red = False, True
                break
        self.root.red = False

    def delete(self, key):
        node = self.search(key)
        if node is None:
            return
        if node.left and node.right:                     # two children: use the next larger key
            larger = node.right
            while larger.left:
                larger = larger.left
            node.key = larger.key
            node = larger
        child, parent = node.left or node.right, node.parent
        was_left = parent is not None and parent.left is node
        self.replace(node, child)
        if is_red(child):
            child.red = False
        elif not node.red:
            self.repair(parent, was_left)

    def repair(self, parent, left_is_short):
        """One side of parent has one black node too few."""
        while parent:
            sibling = parent.right if left_is_short else parent.left
            if sibling.red:
                self.rotate_up(sibling)
                sibling.red, parent.red = False, True
                sibling = parent.right if left_is_short else parent.left
            near, far = (sibling.left, sibling.right) if left_is_short else (sibling.right, sibling.left)
            if is_red(near) or is_red(far):
                if not is_red(far):
                    self.rotate_up(near)                 # bring the red node to the outside
                    sibling, far = near, sibling
                self.rotate_up(sibling)
                sibling.red = parent.red
                parent.red = far.red = False
                return
            sibling.red = True                           # now both sides are short
            if parent.red:
                parent.red = False
                return
            above = parent.parent
            left_is_short = above is not None and above.left is parent
            parent = above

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
    tree = RedBlackTree()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        tree.insert(key)
    tree.delete(30)
    print(tree.keys())                       # [20, 40, 50, 60, 70, 80]
    print(tree.search(40) is not None)       # True
    print(tree.search(30) is not None)       # False
