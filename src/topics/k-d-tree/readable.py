from math import dist


class Node:
    def __init__(self, point, axis, left, right):
        self.point = point
        self.axis = axis             # 0 splits by x, 1 by y, 2 by z
        self.left = left
        self.right = right


def build(points, depth=0):
    """Split the points in half by x, then y, then x again."""
    if not points:
        return None
    axis = depth % len(points[0])
    points = sorted(points, key=lambda p: p[axis])
    mid = len(points) // 2
    return Node(
        points[mid],
        axis,
        build(points[:mid], depth + 1),
        build(points[mid + 1:], depth + 1),
    )


def nearest(node, target, best=None):
    """Return the point closest to target."""
    if node is None:
        return best
    if best is None or dist(node.point, target) < dist(best, target):
        best = node.point

    gap = target[node.axis] - node.point[node.axis]
    if gap < 0:
        near, far = node.left, node.right
    else:
        near, far = node.right, node.left

    best = nearest(near, target, best)
    if abs(gap) < dist(best, target):    # could the other side be closer?
        best = nearest(far, target, best)
    return best


if __name__ == "__main__":
    points = [(52, 58), (20, 74), (81, 35), (33, 22), (70, 88)]
    root = build(points)
    print(nearest(root, (75, 40)))       # (81, 35)
