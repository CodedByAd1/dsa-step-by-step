import random

LEVELS = 16                              # enough for about 2^16 keys


class Node:
    def __init__(self, key, height):
        self.key = key
        self.next = [None] * height      # one link for each level


class SkipList:
    def __init__(self):
        self.head = Node(None, LEVELS)

    def last_before(self, key):
        """For each level, the last node whose key is smaller than key."""
        last = [self.head] * LEVELS
        node = self.head
        for level in reversed(range(LEVELS)):
            while node.next[level] and node.next[level].key < key:
                node = node.next[level]              # go right
            last[level] = node                       # go down
        return last

    def search(self, key):
        node = self.last_before(key)[0].next[0]
        return node is not None and node.key == key

    def insert(self, key):
        if self.search(key):
            return
        height = 1
        while height < LEVELS and random.random() < 0.5:     # flip a coin
            height += 1
        node = Node(key, height)
        last = self.last_before(key)
        for level in range(height):
            node.next[level] = last[level].next[level]
            last[level].next[level] = node

    def delete(self, key):
        last = self.last_before(key)
        node = last[0].next[0]
        if node is None or node.key != key:
            return
        for level in range(len(node.next)):
            last[level].next[level] = node.next[level]

    def keys(self):
        """All keys in sorted order. Level 0 links every node."""
        found, node = [], self.head.next[0]
        while node:
            found.append(node.key)
            node = node.next[0]
        return found


if __name__ == "__main__":
    numbers = SkipList()
    for key in [50, 30, 70, 20, 40, 60, 80]:
        numbers.insert(key)
    numbers.delete(30)
    print(numbers.keys())             # [20, 40, 50, 60, 70, 80]
    print(numbers.search(40))         # True
    print(numbers.search(30))         # False
