class Node:
    def __init__(self, key):
        self.key = key
        self.prev = self                 # a node alone is its own neighbour
        self.next = self


class CircularDoublyLinkedList:
    def __init__(self):
        self.head = None                 # the first node; head.prev is the last

    def insert_last(self, key):
        """Put a new node between the last node and the first."""
        node = Node(key)
        if self.head is None:
            self.head = node
            return
        self._insert_before(self.head, node)

    def insert_first(self, key):
        self.insert_last(key)            # the place is the same
        self.head = self.head.prev       # only head has to move

    def insert_at(self, key, position):
        if position == 0:
            self.insert_first(key)
            return
        cur = self.head
        for i in range(position):
            if cur is None or (i > 0 and cur is self.head):
                raise IndexError("the list is too short")
            cur = cur.next
        self._insert_before(cur, Node(key))

    def _insert_before(self, after, node):
        before = after.prev
        node.prev, node.next = before, after
        before.next = node
        after.prev = node

    def _unlink(self, node):
        if node.next is node:
            self.head = None             # that was the only node
            return
        node.prev.next = node.next
        node.next.prev = node.prev
        if node is self.head:
            self.head = node.next

    def delete_first(self):
        if self.head is not None:
            self._unlink(self.head)

    def delete_last(self):
        if self.head is not None:
            self._unlink(self.head.prev)

    def delete(self, key):
        """Delete the first node that holds key, if there is one."""
        cur = self.head
        while cur is not None:
            if cur.key == key:
                self._unlink(cur)
                return
            cur = cur.next
            if cur is self.head:         # all the way round
                return

    def search(self, key):
        """Return the position of key, or -1."""
        for position, k in enumerate(self.keys()):
            if k == key:
                return position
        return -1

    def keys(self):
        found, cur = [], self.head
        while cur is not None:
            found.append(cur.key)
            cur = cur.next
            if cur is self.head:
                break
        return found


if __name__ == "__main__":
    numbers = CircularDoublyLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
