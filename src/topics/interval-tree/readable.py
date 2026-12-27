class Node:
    def __init__(self, interval):
        self.interval = interval
        self.left = self.right = None
        self.last = interval[1]                 # the latest end in this part of the tree


def build(intervals):
    """Build a balanced tree, sorted by where the intervals begin."""
    def make(items):
        if not items:
            return None
        mid = len(items) // 2
        node = Node(items[mid])
        node.left, node.right = make(items[:mid]), make(items[mid + 1:])
        for child in (node.left, node.right):
            if child:
                node.last = max(node.last, child.last)
        return node

    return make(sorted(intervals))


def containing(node, place):
    """Return all intervals that contain the place."""
    if node is None or node.last < place:       # nothing here reaches the place
        return []
    found = containing(node.left, place)
    start, end = node.interval
    if start <= place <= end:
        found.append(node.interval)
    if start <= place:                          # otherwise all to the right begin too late
        found += containing(node.right, place)
    return found


if __name__ == "__main__":
    tree = build([(2, 6), (5, 11), (1, 3), (8, 14), (10, 16), (4, 5)])
    print(containing(tree, 12))   # [(8, 14), (10, 16)]
