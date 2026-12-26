class Node:
    def __init__(self, key, next_node=None):
        self.key = key
        self.next = next_node


def reverse(head):
    """Turn every link round and return the new head."""
    prev, cur = None, head
    while cur is not None:
        next_node = cur.next         # remember the rest of the list
        cur.next = prev              # turn this link round
        prev = cur
        cur = next_node
    return prev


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
    head = from_keys([42, 17, 68, 25, 91, 8])
    print(to_keys(reverse(head)))    # [8, 91, 25, 68, 17, 42]
