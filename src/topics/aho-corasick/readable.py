from collections import deque


class Node:
    def __init__(self):
        self.kids = {}
        self.fallback = None
        self.words = []                 # the words that end here


def build(words):
    root = Node()
    for word in words:                  # 1. put every word into one trie
        node = root
        for letter in word:
            node = node.kids.setdefault(letter, Node())
        node.words.append(word)

    queue = deque()                     # 2. add the fallback links, level by level
    for kid in root.kids.values():
        kid.fallback = root
        queue.append(kid)
    while queue:
        node = queue.popleft()
        for letter, kid in node.kids.items():
            back = node.fallback
            while back is not root and letter not in back.kids:
                back = back.fallback
            kid.fallback = back.kids.get(letter, root)
            kid.words += kid.fallback.words             # shorter words that end here too
            queue.append(kid)
    return root


def aho_corasick(text, words):
    """Return (place, word) for every find, in the order in which they end."""
    node = root = build(words)
    finds = []
    for i, letter in enumerate(text):
        while node is not root and letter not in node.kids:
            node = node.fallback
        node = node.kids.get(letter, root)
        finds += [(i + 1 - len(word), word) for word in node.words]
    return finds


if __name__ == "__main__":
    print(aho_corasick("USHERS", ["HE", "SHE", "HIS", "HERS"]))   # [(1, 'SHE'), (2, 'HE'), (2, 'HERS')]
