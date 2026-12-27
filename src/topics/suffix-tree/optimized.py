class Node:
    def __init__(self, start, end):
        self.start, self.end = start, end       # the link is text[start:end]. None: up to the end of the text
        self.kids = {}
        self.link = None                        # leads to the node for the same path without its first letter


def suffix_tree(text):
    """Ukkonen's algorithm. It reads the text once, from left to right."""
    text += "$"
    root = Node(0, 0)
    node, edge, length = root, 0, 0             # where we stand: `length` letters into the link of text[edge]
    waiting = 0                                 # suffixes that are not in the tree with an own leaf yet
    for i, letter in enumerate(text):           # all leaves grow by themselves, because they have no end
        waiting += 1
        last = None                             # the inner node that still needs its link
        while waiting:
            if length == 0:
                edge = i
            kid = node.kids.get(text[edge])
            if kid is None:
                node.kids[text[edge]] = Node(i, None)
                if last:
                    last.link = node
                last = None
            else:
                size = (kid.end or i + 1) - kid.start
                if length >= size:              # the place is further down
                    node, edge, length = kid, edge + size, length - size
                    continue
                if text[kid.start + length] == letter:
                    length += 1                 # already in the tree, so all shorter ones are too
                    if last:
                        last.link = node
                    break
                top = Node(kid.start, kid.start + length)
                node.kids[text[edge]] = top
                top.kids[letter] = Node(i, None)
                kid.start += length
                top.kids[text[kid.start]] = kid
                if last:
                    last.link = top
                last = top
            waiting -= 1
            if node is root and length:
                length -= 1
                edge = i - waiting + 1
            elif node is not root:
                node = node.link or root
    return text, root


def suffixes(text, node, path=""):
    """List every path from the root to a leaf."""
    path += text[node.start:node.end]
    return [path] if not node.kids else [s for c in sorted(node.kids) for s in suffixes(text, node.kids[c], path)]


if __name__ == "__main__":
    print(suffixes(*suffix_tree("BANANA")))     # ['$', 'A$', 'ANA$', 'ANANA$', 'BANANA$', 'NA$', 'NANA$']
