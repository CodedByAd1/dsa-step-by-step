class Node:
    def __init__(self):
        self.children = {}               # letter -> child
        self.is_word = False


class Trie:
    def __init__(self):
        self.root = Node()

    def insert(self, word):
        node = self.root
        for letter in word:
            if letter not in node.children:
                node.children[letter] = Node()
            node = node.children[letter]
        node.is_word = True

    def find(self, text):
        """The node at the end of text, or None."""
        node = self.root
        for letter in text:
            node = node.children.get(letter)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self.find(word)
        return node is not None and node.is_word

    def starts_with(self, prefix):
        """All words that start with prefix, in alphabetical order."""
        found = []

        def visit(node, text):
            if node.is_word:
                found.append(text)
            for letter in sorted(node.children):
                visit(node.children[letter], text + letter)

        top = self.find(prefix)
        if top:
            visit(top, prefix)
        return found

    def delete(self, word):
        if not self.search(word):
            return
        way = [self.root]                            # every node from the root to the end of word
        for letter in word:
            way.append(way[-1].children[letter])
        way[-1].is_word = False
        for letter in reversed(word):
            node = way.pop()
            if node.is_word or node.children:        # another word needs this node
                break
            del way[-1].children[letter]


if __name__ == "__main__":
    tree = Trie()
    for word in ["car", "cat", "do", "dog", "ten", "card"]:
        tree.insert(word)
    tree.delete("cat")
    print(tree.starts_with("ca"))      # ['car', 'card']
    print(tree.search("dog"))          # True
    print(tree.search("ca"))           # False
