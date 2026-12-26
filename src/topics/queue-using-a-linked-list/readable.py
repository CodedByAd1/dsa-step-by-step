class Node:
    def __init__(self, value):
        self.value = value
        self.next = None


class Queue:
    def __init__(self):
        self.front = None
        self.rear = None

    def enqueue(self, value):
        node = Node(value)
        if self.rear is None:
            self.front = self.rear = node
            return
        self.rear.next = node
        self.rear = node

    def dequeue(self):
        value = self.peek()
        self.front = self.front.next
        if self.front is None:           # that was the last value
            self.rear = None
        return value

    def peek(self):
        if self.front is None:
            raise IndexError("the queue is empty")
        return self.front.value

    def is_empty(self):
        return self.front is None


if __name__ == "__main__":
    queue = Queue()
    for value in [42, 17, 68]:
        queue.enqueue(value)
    while not queue.is_empty():
        print(queue.dequeue())       # 42, then 17, then 68
