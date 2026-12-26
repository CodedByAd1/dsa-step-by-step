class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def from_preorder(preorder, inorder):
    names = iter(preorder)                   # the roots, from first to last

    def build(part):
        if not part:
            return None
        root = Node(next(names))
        at = part.index(root.key)
        root.left = build(part[:at])
        root.right = build(part[at + 1:])
        return root

    return build(inorder)


def from_postorder(postorder, inorder):
    names = reversed(postorder)              # the roots, from last to first

    def build(part):
        if not part:
            return None
        root = Node(next(names))
        at = part.index(root.key)
        root.right = build(part[at + 1:])    # backwards, the right side comes first
        root.left = build(part[:at])
        return root

    return build(inorder)


def postorder(node):
    return postorder(node.left) + postorder(node.right) + node.key if node else ""


def preorder(node):
    return node.key + preorder(node.left) + preorder(node.right) if node else ""


if __name__ == "__main__":
    print(postorder(from_preorder("ABDEHCFG", "DBHEAFCG")))      # DHEBFGCA
    print(preorder(from_postorder("DHEBFGCA", "DBHEAFCG")))      # ABDEHCFG
