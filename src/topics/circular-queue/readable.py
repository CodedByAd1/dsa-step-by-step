class CircularQueue:
    def __init__(self, size):
        self.items = [None] * size
        self.front = 0                   # place of the first value
        self.count = 0                   # how many values there are

    def enqueue(self, value):
        if self.count == len(self.items):
            raise OverflowError("the queue is full")
        rear = (self.front + self.count) % len(self.items)     # wraps round to 0
        self.items[rear] = value
        self.count += 1

    def dequeue(self):
        value = self.peek()
        self.front = (self.front + 1) % len(self.items)
        self.count -= 1
        return value

    def peek(self):
        if self.is_empty():
            raise IndexError("the queue is empty")
        return self.items[self.front]

    def is_empty(self):
        return self.count == 0


if __name__ == "__main__":
    queue = CircularQueue(3)
    for value in [42, 17, 68]:
        queue.enqueue(value)
    queue.dequeue()                  # 42 leaves, and its place is free
    queue.enqueue(25)                # 25 goes into the same place
    while not queue.is_empty():
        print(queue.dequeue())       # 17, then 68, then 25
