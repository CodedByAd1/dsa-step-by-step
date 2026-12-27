MOST = 3        # room for this many children. Real trees use about 50


def around(boxes):
    """The smallest box (left, bottom, right, top) around all boxes."""
    lefts, bottoms, rights, tops = zip(*boxes)
    return min(lefts), min(bottoms), max(rights), max(tops)


def area(box):
    return (box[2] - box[0]) * (box[3] - box[1])


def growth(box, other):
    """How much the area of a box grows if it takes in another one."""
    return area(around([box, other])) - area(box)


class Node:
    def __init__(self, children, is_leaf):
        self.children = children        # points in a leaf, otherwise nodes
        self.is_leaf = is_leaf
        self.update()

    def update(self):
        self.box = around([box_of(child) for child in self.children])


def box_of(item):
    return item.box if isinstance(item, Node) else (*item, *item)


def split(node):
    """Move about half of the children to a new node, and return it."""
    items = node.children
    pairs = [(a, b) for b in range(len(items)) for a in range(b)]
    # the two that waste the most space together begin the two halves
    a, b = max(pairs, key=lambda p: area(around([box_of(items[p[0]]), box_of(items[p[1]])])) - area(box_of(items[p[0]])) - area(box_of(items[p[1]])))
    halves = [[items[a]], [items[b]]]
    rest = [item for i, item in enumerate(items) if i not in (a, b)]
    for left, item in zip(range(len(rest), 0, -1), rest):
        costs = [growth(around([box_of(x) for x in half]), box_of(item)) for half in halves]
        short = [i for i in (0, 1) if len(halves[i]) + left <= 2]   # each half needs two
        halves[short[0] if short else costs.index(min(costs))].append(item)
    node.children = halves[0]
    node.update()
    return Node(halves[1], node.is_leaf)


def insert_into(node, point):
    """Return a new node if this one had to be split."""
    if node.is_leaf:
        node.children.append(point)
    else:
        box = box_of(point)
        child = min(node.children, key=lambda c: (growth(c.box, box), area(c.box)))
        new = insert_into(child, point)
        if new:
            node.children.append(new)
    node.update()
    return split(node) if len(node.children) > MOST else None


def insert(root, point):
    if root is None:
        return Node([point], True)
    new = insert_into(root, point)
    return Node([root, new], False) if new else root


def find(node, window):
    """Return all points in the window (left, bottom, right, top)."""
    left, bottom, right, top = node.box
    if right < window[0] or window[2] < left or top < window[1] or window[3] < bottom:
        return []
    if node.is_leaf:
        return [(x, y) for x, y in node.children if window[0] <= x <= window[2] and window[1] <= y <= window[3]]
    return [point for child in node.children for point in find(child, window)]


if __name__ == "__main__":
    root = None
    for point in [(52, 58), (20, 74), (81, 35), (33, 22), (70, 88), (12, 40), (91, 66), (44, 91), (62, 12)]:
        root = insert(root, point)
    print(sorted(find(root, (58, 28, 96, 72))))   # [(81, 35), (91, 66)]
