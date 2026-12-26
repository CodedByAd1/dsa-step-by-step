class Queue:
    def __init__(self):
        self.inbox = []                  # new values are pushed here
        self.outbox = []                 # old values are popped from here

    def enqueue(self, value):
        self.inbox.append(value)

    def _pour(self):
        """Make sure the oldest value is on top of the out stack."""
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def dequeue(self):
        self._pour()
        if not self.outbox:
            raise IndexError("the queue is empty")
        return self.outbox.pop()

    def peek(self):
        self._pour()
        if not self.outbox:
            raise IndexError("the queue is empty")
        return self.outbox[-1]

    def is_empty(self):
        return not self.inbox and not self.outbox


if __name__ == "__main__":
    queue = Queue()
    for value in [42, 17, 68]:
        queue.enqueue(value)
    while not queue.is_empty():
        print(queue.dequeue())       # 42, then 17, then 68
