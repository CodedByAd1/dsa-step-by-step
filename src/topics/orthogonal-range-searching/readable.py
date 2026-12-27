class Node:
    def __init__(self, point, left, right):
        self.point, self.left, self.right = point, left, right


def build(points, axis=0):
    """Cut the points at the middle one: by x on this level, by y on the next, and so on."""
    if not points:
        return None
    points = sorted(points, key=lambda p: p[axis])
    mid = len(points) // 2
    return Node(points[mid], build(points[:mid], 1 - axis), build(points[mid + 1:], 1 - axis))


def everything(node):
    if node is None:
        return []
    return everything(node.left) + [node.point] + everything(node.right)


def find(node, window, part=((float("-inf"),) * 2, (float("inf"),) * 2), axis=0):
    """Return all points in the window. Window and part are (lower left, upper right)."""
    if node is None:
        return []
    low, high = window
    part_low, part_high = part
    if any(part_high[k] < low[k] or high[k] < part_low[k] for k in (0, 1)):
        return []                                           # the window does not reach this part
    if all(low[k] <= part_low[k] and part_high[k] <= high[k] for k in (0, 1)):
        return everything(node)                             # the part lies completely in the window

    here = [node.point] if all(low[k] <= node.point[k] <= high[k] for k in (0, 1)) else []
    cut = node.point[axis]
    if axis == 0:
        left_high, right_low = (cut, part_high[1]), (cut, part_low[1])
    else:
        left_high, right_low = (part_high[0], cut), (part_low[0], cut)
    return (
        here
        + find(node.left, window, (part_low, left_high), 1 - axis)
        + find(node.right, window, (right_low, part_high), 1 - axis)
    )


if __name__ == "__main__":
    points = [(52, 58), (20, 74), (81, 35), (33, 22), (70, 88), (12, 40), (91, 66), (44, 91), (62, 12)]
    tree = build(points)
    print(sorted(find(tree, ((58, 28), (96, 72)))))         # [(81, 35), (91, 66)]
