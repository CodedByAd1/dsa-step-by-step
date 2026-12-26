class Node:
    def __init__(self, key):
        self.key = key
        self.next = None


class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def insert_first(self, key):
        node = Node(key)
        node.next = self.head
        self.head = node

    def insert_last(self, key):
        node = Node(key)
        if self.head is None:
            self.head = node
            return
        cur = self.head
        while cur.next is not None:
            cur = cur.next
        cur.next = node

    def insert_at(self, key, position):
        if position == 0:
            self.insert_first(key)
            return
        before = self.head               # find the node just before the position
        for _ in range(position - 1):
            before = before and before.next
        if before is None:
            raise IndexError("the list is too short")
        node = Node(key)
        node.next = before.next          # this link first, or the rest is lost
        before.next = node

    def delete_first(self):
        if self.head is not None:
            self.head = self.head.next

    def delete_last(self):
        if self.head is None or self.head.next is None:
            self.head = None
            return
        cur = self.head
        while cur.next.next is not None:
            cur = cur.next
        cur.next = None

    def delete(self, key):
        """Delete the first node that holds key, if there is one."""
        prev, cur = None, self.head
        while cur is not None and cur.key != key:
            prev, cur = cur, cur.next
        if cur is None:
            return
        if prev is None:
            self.head = cur.next
        else:
            prev.next = cur.next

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
    numbers = SinglyLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
