from heapq import heappop, heappush


class MinHeap:
    """The same heap with Python's own heapq, which is written in C.

    lower_key only adds the new key and notes that one copy of the old key is dead.
    A dead key is thrown away when it reaches the root, so nothing is ever searched.
    """

    def __init__(self):
        self.a = []
        self.dead = {}

    def insert(self, key):
        heappush(self.a, key)

    def smallest(self):
        while self.dead.get(self.a[0], 0):
            self.dead[heappop(self.a)] -= 1
        return self.a[0]

    def remove_smallest(self):
        self.smallest()              # throws dead keys away first
        return heappop(self.a)

    def lower_key(self, key, new_key):
        self.dead[key] = self.dead.get(key, 0) + 1
        heappush(self.a, new_key)


if __name__ == "__main__":
    heap = MinHeap()
    for key in [12, 25, 18, 40, 33]:
        heap.insert(key)
    heap.lower_key(40, 8)
    print([heap.remove_smallest() for _ in range(5)])   # [8, 12, 18, 25, 33]
