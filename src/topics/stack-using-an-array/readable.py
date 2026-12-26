class Stack:
    def __init__(self, size):
        self.items = [None] * size
        self.top = -1                    # place of the value on top

    def push(self, value):
        if self.top == len(self.items) - 1:
            raise OverflowError("the stack is full")
        self.top += 1
        self.items[self.top] = value

    def pop(self):
        value = self.peek()
        self.top -= 1
        return value

    def peek(self):
        if self.top == -1:
            raise IndexError("the stack is empty")
        return self.items[self.top]

    def is_empty(self):
        return self.top == -1


if __name__ == "__main__":
    stack = Stack(8)
    for value in [42, 17, 68]:
        stack.push(value)
    while not stack.is_empty():
        print(stack.pop())           # 68, then 17, then 42
