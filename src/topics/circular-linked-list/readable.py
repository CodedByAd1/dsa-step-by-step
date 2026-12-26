class Node:
    def __init__(self, key):
        self.key = key
        self.next = self                 # a node alone points at itself


class CircularLinkedList:
    def __init__(self):
        self.tail = None                 # the last node; tail.next is the first

    def insert_first(self, key):
        node = Node(key)
        if self.tail is None:
            self.tail = node
            return
        node.next = self.tail.next
        self.tail.next = node

    def insert_last(self, key):
        self.insert_first(key)           # it goes between the last node and the first
        self.tail = self.tail.next       # and then it becomes the last

    def insert_at(self, key, position):
        if position == 0:
            self.insert_first(key)
            return
        if self.tail is None:
            raise IndexError("the list is too short")
        before = self.tail.next          # find the node just before the position
        for _ in range(position - 1):
            if before is self.tail:
                raise IndexError("the list is too short")
            before = before.next
        node = Node(key)
        node.next = before.next
        before.next = node
        if before is self.tail:
            self.tail = node

    def delete_first(self):
        if self.tail is None or self.tail.next is self.tail:
            self.tail = None
            return
        self.tail.next = self.tail.next.next

    def delete_last(self):
        if self.tail is None or self.tail.next is self.tail:
            self.tail = None
            return
        cur = self.tail.next
        while cur.next is not self.tail:
            cur = cur.next
        cur.next = self.tail.next
        self.tail = cur

    def delete(self, key):
        """Delete the first node that holds key, if there is one."""
        if self.tail is None:
            return
        prev, cur = self.tail, self.tail.next
        while cur.key != key:
            if cur is self.tail:         # all the way round
                return
            prev, cur = cur, cur.next
        if cur is prev:
            self.tail = None             # that was the only node
            return
        prev.next = cur.next
        if cur is self.tail:
            self.tail = prev

    def search(self, key):
        """Return the position of key, or -1."""
        for position, k in enumerate(self.keys()):
            if k == key:
                return position
        return -1

    def keys(self):
        found = []
        if self.tail is not None:
            cur = self.tail.next
            while True:
                found.append(cur.key)
                if cur is self.tail:
                    break
                cur = cur.next
        return found


if __name__ == "__main__":
    numbers = CircularLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
