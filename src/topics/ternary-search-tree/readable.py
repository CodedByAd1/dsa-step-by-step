class Node:
    def __init__(self, letter):
        self.letter = letter
        self.left = None                 # smaller letters for the same place in the word
        self.mid = None                  # the next letter of the word
        self.right = None                # larger letters for the same place in the word
        self.is_word = False


def insert(node, word, i=0):
    """Insert word[i:] below node. Return the top of the changed tree."""
    if node is None:
        node = Node(word[i])
    if word[i] < node.letter:
        node.left = insert(node.left, word, i)
    elif word[i] > node.letter:
        node.right = insert(node.right, word, i)
    elif i + 1 < len(word):
        node.mid = insert(node.mid, word, i + 1)
    else:
        node.is_word = True
    return node


def find(node, text):
    """The node of the last letter of text, or None."""
    i = 0
    while node:
        if text[i] < node.letter:
            node = node.left
        elif text[i] > node.letter:
            node = node.right
        elif i + 1 < len(text):
            node, i = node.mid, i + 1
        else:
            break
    return node


def delete(node, word, i=0):
    """Delete word[i:] below node. Return the top of the changed tree."""
    if node is None:
        return None
    if word[i] < node.letter:
        node.left = delete(node.left, word, i)
    elif word[i] > node.letter:
        node.right = delete(node.right, word, i)
    elif i + 1 < len(word):
        node.mid = delete(node.mid, word, i + 1)
    else:
        node.is_word = False
    if node.is_word or node.mid:
        return node
    if node.left is None or node.right is None:      # no word needs this node any more
        return node.left or node.right
    smallest = node.right                            # letters on both sides: use the next larger one
    while smallest.left:
        smallest = smallest.left
    node.right = without_smallest(node.right)
    smallest.left, smallest.right = node.left, node.right
    return smallest


def without_smallest(node):
    if node.left is None:
        return node.right
    node.left = without_smallest(node.left)
    return node


def words(node, text=""):
    """All words below node, in alphabetical order. text holds the letters above it."""
    if node is None:
        return []
    here = [text + node.letter] if node.is_word else []
    return words(node.left, text) + here + words(node.mid, text + node.letter) + words(node.right, text)


class TernarySearchTree:
    def __init__(self):
        self.root = None

    def insert(self, word):
        self.root = insert(self.root, word)

    def delete(self, word):
        self.root = delete(self.root, word)

    def search(self, word):
        node = find(self.root, word)
        return node is not None and node.is_word

    def starts_with(self, prefix):
        top = find(self.root, prefix)
        if top is None:
            return []
        return ([prefix] if top.is_word else []) + words(top.mid, prefix)


if __name__ == "__main__":
    tree = TernarySearchTree()
    for word in ["car", "cat", "do", "dog", "ten", "card"]:
        tree.insert(word)
    tree.delete("cat")
    print(tree.starts_with("ca"))      # ['car', 'card']
    print(tree.search("dog"))          # True
    print(tree.search("ca"))           # False
