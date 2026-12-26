class Node:
    def __init__(self, label="", is_word=False):
        self.label = label               # one or more letters
        self.is_word = is_word
        self.children = {}               # first letter of its label -> child


def shared(a, b):
    """How many letters at the start of a and b are the same?"""
    n = 0
    while n < min(len(a), len(b)) and a[n] == b[n]:
        n += 1
    return n


class RadixTree:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node, rest = self.root, word
        while rest:
            child = node.children.get(rest[0])
            if child is None:
                node.children[rest[0]] = Node(rest, True)    # one node for all the letters left
                return
            n = shared(child.label, rest)
            if n < len(child.label):                         # they differ inside the label: split it
                top = Node(child.label[:n])
                child.label = child.label[n:]
                top.children[child.label[0]] = child
                node.children[rest[0]] = child = top
            node, rest = child, rest[n:]
        node.is_word = True

    def search(self, word):
        node, rest = self.root, word
        while rest:
            node = node.children.get(rest[0])
            if node is None or not rest.startswith(node.label):
                return False
            rest = rest[len(node.label):]
        return node.is_word

    def starts_with(self, prefix):
        """All words that start with prefix, in alphabetical order."""
        found = []

        def visit(node, text):
            text += node.label
            if text[:len(prefix)] != prefix[:len(text)]:
                return                                       # no word below can start with prefix
            if node.is_word and len(text) >= len(prefix):
                found.append(text)
            for letter in sorted(node.children):
                visit(node.children[letter], text)

        visit(self.root, "")
        return found

    def delete(self, word):
        if not self.search(word):
            return
        parent, node, rest = None, self.root, word
        while rest:
            parent, node = node, node.children[rest[0]]
            rest = rest[len(node.label):]
        node.is_word = False
        if not node.children:
            del parent.children[node.label[0]]
            node = parent
        if len(node.children) == 1 and not node.is_word and node is not self.root:
            [child] = node.children.values()                 # only one way on: join the two labels
            node.label += child.label
            node.is_word, node.children = child.is_word, child.children


if __name__ == "__main__":
    tree = RadixTree()
    for word in ["car", "cat", "do", "dog", "ten", "card"]:
        tree.insert(word)
    tree.delete("cat")
    print(tree.starts_with("ca"))      # ['car', 'card']
    print(tree.search("dog"))          # True
    print(tree.search("ca"))           # False
