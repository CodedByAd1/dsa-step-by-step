class Node:
    __slots__ = ("key", "next")      # a node without extra room takes less memory

    def __init__(self, key, next_node=None):
        self.key = key
        self.next = next_node


class SinglyLinkedList:
    """Also remembers the last node and the size."""

    def __init__(self):
        self.head = self.tail = None
        self.size = 0

    def insert_first(self, key):
        self.head = Node(key, self.head)
        if self.tail is None:
            self.tail = self.head
        self.size += 1

    def insert_last(self, key):          # one step, because tail is known
        if self.tail is None:
            self.insert_first(key)
            return
        self.tail.next = Node(key)
        self.tail = self.tail.next
        self.size += 1

    def insert_at(self, key, position):
        if position > self.size:
            raise IndexError("the list is too short")
        if position == 0:
            self.insert_first(key)
        elif position == self.size:
            self.insert_last(key)
        else:
            before = self.head
            for _ in range(position - 1):
                before = before.next
            before.next = Node(key, before.next)
            self.size += 1

    def _delete_after(self, prev):
        """Delete the node after prev, or the first node if prev is None."""
        old = self.head if prev is None else prev.next
        if prev is None:
            self.head = old.next
        else:
            prev.next = old.next
        if old is self.tail:
            self.tail = prev
        self.size -= 1

    def delete_first(self):
        if self.head is not None:
            self._delete_after(None)

    def delete_last(self):
        prev, cur = None, self.head
        while cur is not self.tail:
            prev, cur = cur, cur.next
        if cur is not None:
            self._delete_after(prev)

    def delete(self, key):
        prev, cur = None, self.head
        while cur is not None and cur.key != key:
            prev, cur = cur, cur.next
        if cur is not None:
            self._delete_after(prev)

    def __iter__(self):
        cur = self.head
        while cur is not None:
            yield cur.key
            cur = cur.next

    def search(self, key):
        return next((i for i, k in enumerate(self) if k == key), -1)

    def keys(self):
        return list(self)


if __name__ == "__main__":
    numbers = SinglyLinkedList()
    for key in [42, 17, 68, 25, 91]:
        numbers.insert_last(key)
    numbers.insert_at(53, 3)
    numbers.delete(17)
    print(numbers.keys())            # [42, 68, 53, 25, 91]
    print(numbers.search(25))        # 3
