class Deque:
    def __init__(self, size):
        self.items = [None] * size
        self.front = 0                   # place of the first value
        self.count = 0                   # how many values there are

    def add_rear(self, value):
        self._check_room()
        self.items[(self.front + self.count) % len(self.items)] = value
        self.count += 1

    def add_front(self, value):
        self._check_room()
        self.front = (self.front - 1) % len(self.items)    # before place 0 comes the last place
        self.items[self.front] = value
        self.count += 1

    def remove_front(self):
        self._check_not_empty()
        value = self.items[self.front]
        self.front = (self.front + 1) % len(self.items)
        self.count -= 1
        return value

    def remove_rear(self):
        self._check_not_empty()
        self.count -= 1
        return self.items[(self.front + self.count) % len(self.items)]

    def is_empty(self):
        return self.count == 0

    def _check_room(self):
        if self.count == len(self.items):
            raise OverflowError("the deque is full")

    def _check_not_empty(self):
        if self.count == 0:
            raise IndexError("the deque is empty")


if __name__ == "__main__":
    deque = Deque(8)
    for value in [42, 17, 68]:
        deque.add_rear(value)
    deque.add_front(91)              # 91 42 17 68
    print(deque.remove_front())      # 91
    print(deque.remove_rear())       # 68
    print(deque.remove_front())      # 42
