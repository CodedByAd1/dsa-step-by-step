class Node:
    def __init__(self, name, parent=None):
        self.name = name
        self.parent = parent
        self.depth = parent.depth + 1 if parent else 0


def lca(a, b):
    while a.depth > b.depth:         # first bring both to the same level
        a = a.parent
    while b.depth > a.depth:
        b = b.parent
    while a is not b:                # then climb together until they meet
        a, b = a.parent, b.parent
    return a


if __name__ == "__main__":
    a = Node("A")
    b, c = Node("B", a), Node("C", a)
    d, e = Node("D", b), Node("E", b)
    f = Node("F", d)
    print(lca(f, e).name)            # B
    print(lca(f, c).name)            # A
