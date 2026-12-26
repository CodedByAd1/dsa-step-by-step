class Node:
    def __init__(self, key, next_node=None):
        self.key = key
        self.next = next_node


def merge(a, b):
    """Join two sorted lists into one and return its head."""
    dummy = tail = Node(None)        # the merged list grows behind this node
    while a is not None and b is not None:
        if a.key <= b.key:
            tail.next = a
            a = a.next
        else:
            tail.next = b
            b = b.next
        tail = tail.next
    tail.next = a if a is not None else b    # the rest is already sorted
    return dummy.next


def from_keys(keys):
    head = None
    for key in reversed(keys):
        head = Node(key, head)
    return head


def to_keys(head):
    keys = []
    while head is not None:
        keys.append(head.key)
        head = head.next
    return keys


if __name__ == "__main__":
    a = from_keys([8, 25, 42, 91])
    b = from_keys([17, 34, 53, 60])
    print(to_keys(merge(a, b)))      # [8, 17, 25, 34, 42, 53, 60, 91]
