class Node:
    def __init__(self, key):
        self.key = key
        self.next = None


def find_loop(head):
    """Brent's method. Return the node where the loop starts, or None if the list ends."""
    if head is None:
        return None
    waiting, walker = head, head.next
    steps = limit = 1
    while walker is not waiting:
        if walker is None:
            return None
        if steps == limit:               # jump to the walker, and wait twice as long
            waiting = walker
            limit *= 2
            steps = 0
        walker = walker.next
        steps += 1

    # steps is now the length of the loop. Keep two walkers exactly that far apart.
    behind = ahead = head
    for _ in range(steps):
        ahead = ahead.next
    while behind is not ahead:
        behind = behind.next
        ahead = ahead.next
    return behind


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
