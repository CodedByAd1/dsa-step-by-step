class Node:
    def __init__(self, value, below):
        self.value = value
        self.next = below


class Stack:
    def __init__(self):
        self.top = None

    def push(self, value):
        self.top = Node(value, self.top)     # the new node points at the old top

    def pop(self):
        value = self.peek()
        self.top = self.top.next
        return value

    def peek(self):
        if self.top is None:
            raise IndexError("the stack is empty")
        return self.top.value

    def is_empty(self):
        return self.top is None


if __name__ == "__main__":
    stack = Stack()
    for value in [42, 17, 68]:
        stack.push(value)
    while not stack.is_empty():
        print(stack.pop())           # 68, then 17, then 42
