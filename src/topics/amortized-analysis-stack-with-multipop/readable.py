class Stack:
    def __init__(self):
        self.items = []
        self.cost = 0                       # the real cost of all operations so far

    def push(self, item):
        self.items.append(item)
        self.cost += 1

    def multipop(self, k):
        """Take away the top k items, or all if there are fewer."""
        while k > 0 and self.items:
            self.items.pop()
            self.cost += 1
            k -= 1


if __name__ == "__main__":
    stack = Stack()
    for number in range(100):
        stack.push(number)
        if number % 10 == 9:
            stack.multipop(10)              # costly, but only once after ten cheap ones
    print(stack.cost)                       # 200: 110 operations, less than 2 for each
