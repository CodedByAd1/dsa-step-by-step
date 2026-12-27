class Node:
    def __init__(self, key):
        self.key = key
        self.next = None


class HashTable:
    """Every place holds a linked list of the keys that belong there."""

    def __init__(self, m=11):
        self.heads = [None] * m

    def insert(self, key):
        place = key % len(self.heads)
        node = self.heads[place]
        if node is None:
            self.heads[place] = Node(key)
            return
        while node.key != key:
            if node.next is None:
                node.next = Node(key)    # the key was not there, so add it at the end
            node = node.next

    def search(self, key):
        node = self.heads[key % len(self.heads)]
        while node and node.key != key:
            node = node.next
        return node is not None

    def delete(self, key):
        place = key % len(self.heads)
        before = None
        node = self.heads[place]
        while node and node.key != key:
            before = node
            node = node.next
        if node is None:
            return                       # the key is not in the table
        if before:
            before.next = node.next
        else:
            self.heads[place] = node.next


if __name__ == "__main__":
    table = HashTable()
    for key in (48, 72, 15, 61, 93, 26):
        table.insert(key)
    table.delete(15)
    print(table.search(26), table.search(15))    # True False
