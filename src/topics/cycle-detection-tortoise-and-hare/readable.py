class Node:
    def __init__(self, key):
        self.key = key
        self.next = None


def find_loop(head):
    """Return the node where the loop starts, or None if the list ends."""
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next                 # one step
        fast = fast.next.next            # two steps
        if slow is fast:
            return loop_start(head, slow)
    return None


def loop_start(head, meet):
    a, b = head, meet
    while a is not b:
        a = a.next
        b = b.next
    return a


def make_list(keys, back_to=None):
    """Join the keys. The last node points at position back_to, or at nothing."""
    nodes = [Node(key) for key in keys]
    for node, following in zip(nodes, nodes[1:]):
        node.next = following
    if back_to is not None:
        nodes[-1].next = nodes[back_to]
    return nodes[0]


if __name__ == "__main__":
    print(find_loop(make_list("ABCDEFGHI", back_to=3)).key)   # D
    print(find_loop(make_list("ABCDEFGHI")))                  # None
