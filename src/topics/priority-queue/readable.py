class Node:
    def __init__(self, job, priority):
        self.job = job
        self.priority = priority         # a smaller number is more urgent
        self.next = None


class PriorityQueue:
    """A linked list that is always sorted, most urgent first."""

    def __init__(self):
        self.front = None

    def insert(self, job, priority):
        node = Node(job, priority)
        if self.front is None or priority < self.front.priority:
            node.next = self.front
            self.front = node
            return
        cur = self.front
        while cur.next is not None and cur.next.priority <= priority:
            cur = cur.next               # equal priorities stay in front, because they came first
        node.next = cur.next
        cur.next = node

    def remove(self):
        job = self.peek()
        self.front = self.front.next
        return job

    def peek(self):
        if self.front is None:
            raise IndexError("the queue is empty")
        return self.front.job

    def is_empty(self):
        return self.front is None


if __name__ == "__main__":
    queue = PriorityQueue()
    for job, priority in [("A", 5), ("B", 2), ("C", 8), ("D", 2)]:
        queue.insert(job, priority)
    while not queue.is_empty():
        print(queue.remove())        # B, D, A, C
