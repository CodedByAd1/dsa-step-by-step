class Node:
    def __init__(self, label="", start=None):
        self.label = label              # the letters on the link to this node
        self.start = start              # for a leaf: where its suffix begins
        self.kids = {}                  # by the first letter of their labels


def suffix_tree(text):
    text += "$"
    root = Node()
    for start in range(len(text)):      # the longest suffix first
        node, rest = root, text[start:]
        while rest[0] in node.kids:
            kid = node.kids[rest[0]]
            k = 0
            while k < len(kid.label) and kid.label[k] == rest[k]:
                k += 1
            if k < len(kid.label):      # they differ inside the link, so split it
                top = Node(kid.label[:k])
                node.kids[rest[0]] = top
                kid.label = kid.label[k:]
                top.kids[kid.label[0]] = kid
                kid = top
            node, rest = kid, rest[k:]
        node.kids[rest[0]] = Node(rest, start)
    return root


def find(root, word):
    """Return every place where the word begins."""
    node, rest = root, word
    while rest:
        kid = node.kids.get(rest[0])
        if not kid or not (kid.label.startswith(rest) or rest.startswith(kid.label)):
            return []
        node, rest = kid, rest[len(kid.label):]

    def leaves(n):
        return [n.start] if n.start is not None else [s for k in n.kids.values() for s in leaves(k)]
    return sorted(leaves(node))         # every leaf below begins with the word


if __name__ == "__main__":
    print(find(suffix_tree("BANANA"), "ANA"))   # [1, 3]
