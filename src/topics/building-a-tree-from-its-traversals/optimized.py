class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def from_preorder(preorder, inorder):
    place = {key: i for i, key in enumerate(inorder)}      # no searching, no copying
    names = iter(preorder)

    def build(low, high):                                  # the part inorder[low:high]
        if low == high:
            return None
        root = Node(next(names))
        at = place[root.key]
        root.left = build(low, at)
        root.right = build(at + 1, high)
        return root

    return build(0, len(inorder))


def from_postorder(postorder, inorder):
    place = {key: i for i, key in enumerate(inorder)}
    names = reversed(postorder)

    def build(low, high):
        if low == high:
            return None
        root = Node(next(names))
        at = place[root.key]
        root.right = build(at + 1, high)
        root.left = build(low, at)
        return root

    return build(0, len(inorder))


def postorder(node):
    return postorder(node.left) + postorder(node.right) + node.key if node else ""


def preorder(node):
    return node.key + preorder(node.left) + preorder(node.right) if node else ""


if __name__ == "__main__":
    print(postorder(from_preorder("ABDEHCFG", "DBHEAFCG")))      # DHEBFGCA
    print(preorder(from_postorder("DHEBFGCA", "DBHEAFCG")))      # ABDEHCFG
