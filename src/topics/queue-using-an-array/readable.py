class Queue:
    def __init__(self, size):
        self.items = [None] * size
        self.front = 0                   # place of the first value
        self.rear = -1                   # place of the last value

    def enqueue(self, value):
        if self.rear == len(self.items) - 1:
            raise OverflowError("no place is left at the end")
        self.rear += 1
        self.items[self.rear] = value

    def dequeue(self):
        value = self.peek()
        self.front += 1                  # this place is never used again
        return value

    def peek(self):
        if self.is_empty():
            raise IndexError("the queue is empty")
        return self.items[self.front]

    def is_empty(self):
        return self.front > self.rear


if __name__ == "__main__":
    queue = Queue(8)
    for value in [42, 17, 68]:
        queue.enqueue(value)
    while not queue.is_empty():
        print(queue.dequeue())       # 42, then 17, then 68
