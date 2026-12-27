class Node:
    def __init__(self, x, y):
        self.x, self.y = x, y
        self.children = [None] * 4      # bottom left, bottom right, top left, top right


def quarter(node, x, y):
    """The quarter of the node in which the point lies, from 0 to 3."""
    return 2 * (y >= node.y) + (x >= node.x)


def insert(root, x, y):
    if root is None:
        return Node(x, y)
    node = root
    while True:
        q = quarter(node, x, y)
        if node.children[q] is None:
            node.children[q] = Node(x, y)
            return root
        node = node.children[q]


def find(node, left, bottom, right, top):
    """Return all points in the window."""
    if node is None:
        return []
    found = [(node.x, node.y)] if left <= node.x <= right and bottom <= node.y <= top else []
    for q, child in enumerate(node.children):
        reaches_x = right >= node.x if q % 2 else left < node.x
        reaches_y = top >= node.y if q >= 2 else bottom < node.y
        if reaches_x and reaches_y:
            found += find(child, left, bottom, right, top)
    return found


if __name__ == "__main__":
    root = None
    for x, y in [(52, 58), (20, 74), (81, 35), (33, 22), (70, 88), (12, 40), (91, 66), (44, 91), (62, 12)]:
        root = insert(root, x, y)
    print(sorted(find(root, 58, 28, 96, 72)))   # [(81, 35), (91, 66)]
