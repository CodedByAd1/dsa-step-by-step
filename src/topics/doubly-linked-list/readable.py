class Node:
    def __init__(self, key):
        self.key = key
        self.prev = None
        self.next = None


class DoublyLinkedList:
    def __init__(self):
        self.head = None
        self.tail = None

    def insert_first(self, key):
        node = Node(key)
        if self.head is None:
            self.head = self.tail = node
            return
        node.next = self.head
        self.head.prev = node
        self.head = node

    def insert_last(self, key):
        node = Node(key)
        if self.head is None:
            self.head = self.tail = node
            return
        node.prev = self.tail
        self.tail.next = node
        self.tail = node

    def insert_at(self, key, position):
        if position == 0:
            self.insert_first(key)
            return
        before = self.head               # find the node just before the position
        for _ in range(position - 1):
            before = before and before.next
        if before is None:
            raise IndexError("the list is too short")
        if before is self.tail:
            self.insert_last(key)
            return
        node = Node(key)
        node.prev, node.next = before, before.next
        before.next.prev = node
        before.next = node

    def delete_first(self):
        if self.head is self.tail:       # one node, or none
            self.head = self.tail = None
            return
        self.head = self.head.next
        self.head.prev = None

    def delete_last(self):
        if self.head is self.tail:
            self.head = self.tail = None
            return
        self.tail = self.tail.prev
        self.tail.next = None

    def delete(self, key):
        """Delete the first node that holds key, if there is one."""
        cur = self.head
        while cur is not None and cur.key != key:
            cur = cur.next
        if cur is None:
            return
        if cur is self.head:
            self.delete_first()
        elif cur is self.tail:
            self.delete_last()
        else:
            cur.prev.next = cur.next
            cur.next.prev = cur.prev

    def search(self, key):
        """Return the position of key, or -1."""
        cur, position = self.head, 0
        while cur is not None:
            if cur.key == key:
                return position
            cur, position = cur.next, position + 1
        return -1

    def keys(self):
        found, cur = [], self.head
        while cur is not None:
            found.append(cur.key)
            cur = cur.next
        return found


if __name__ == "__main__":
    numbers = DoublyLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
