from bisect import bisect_left


class Node:
    def __init__(self, by_x):
        self.first, self.last = by_x[0][0], by_x[-1][0]             # smallest and largest x
        self.left = self.right = None
        if len(by_x) > 1:
            mid = (len(by_x) + 1) // 2
            self.left, self.right = Node(by_x[:mid]), Node(by_x[mid:])
        self.by_y = sorted((y, x) for x, y in by_x)                 # all of its points, sorted by y


def find(node, left, bottom, right, top):
    """Return all points in the window."""
    if node.last < left or right < node.first:                      # x is outside for all of them
        return []
    if left <= node.first and node.last <= right:                   # x is inside for all of them
        found = []
        for i in range(bisect_left(node.by_y, (bottom,)), len(node.by_y)):
            y, x = node.by_y[i]
            if y > top:
                break
            found.append((x, y))
        return found
    return find(node.left, left, bottom, right, top) + find(node.right, left, bottom, right, top)


if __name__ == "__main__":
    points = [(52, 58), (20, 74), (81, 35), (33, 22), (70, 88), (12, 40), (91, 66), (44, 91), (62, 12)]
    tree = Node(sorted(points))
    print(sorted(find(tree, 58, 28, 96, 72)))   # [(81, 35), (91, 66)]
