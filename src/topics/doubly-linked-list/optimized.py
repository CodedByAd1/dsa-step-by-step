class Node:
    __slots__ = ("key", "prev", "next")

    def __init__(self, key):
        self.key = key
        self.prev = self.next = self


class DoublyLinkedList:
    """An empty sentinel node joins both ends, so every real node has two neighbours."""

    def __init__(self):
        self.ends = Node(None)           # ends.next is the first node, ends.prev the last

    def _insert_before(self, after, key):
        node = Node(key)
        node.prev, node.next = after.prev, after
        node.prev.next = node.next.prev = node

    def _unlink(self, node):
        if node is not self.ends:        # an empty list has nothing to delete
            node.prev.next = node.next
            node.next.prev = node.prev

    def insert_first(self, key):
        self._insert_before(self.ends.next, key)

    def insert_last(self, key):
        self._insert_before(self.ends, key)

    def insert_at(self, key, position):
        after = self.ends.next
        for _ in range(position):
            if after is self.ends:
                raise IndexError("the list is too short")
            after = after.next
        self._insert_before(after, key)

    def delete_first(self):
        self._unlink(self.ends.next)

    def delete_last(self):
        self._unlink(self.ends.prev)

    def _find(self, key):
        """Return the node that holds key, or the sentinel, and its position."""
        self.ends.key = key              # the walk always finds the key, so it needs only one test
        node, position = self.ends.next, 0
        while node.key != key:
            node, position = node.next, position + 1
        return node, position

    def delete(self, key):
        self._unlink(self._find(key)[0])

    def search(self, key):
        node, position = self._find(key)
        return -1 if node is self.ends else position

    def keys(self):
        found, node = [], self.ends.next
        while node is not self.ends:
            found.append(node.key)
            node = node.next
        return found


if __name__ == "__main__":
    numbers = DoublyLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
