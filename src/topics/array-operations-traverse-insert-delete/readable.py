class Array:
    """A fixed number of places in a row, filled from the left."""

    def __init__(self, size):
        self.places = [None] * size
        self.count = 0

    def traverse(self):
        for i in range(self.count):
            yield self.places[i]

    def insert(self, place, value):
        if self.count == len(self.places):
            raise OverflowError("the array is full")
        if not 0 <= place <= self.count:
            raise IndexError("no such place")
        # Move from the end, so that nothing is overwritten.
        for i in range(self.count - 1, place - 1, -1):
            self.places[i + 1] = self.places[i]
        self.places[place] = value
        self.count += 1

    def delete(self, place):
        if not 0 <= place < self.count:
            raise IndexError("no such place")
        value = self.places[place]
        # Close the gap.
        for i in range(place, self.count - 1):
            self.places[i] = self.places[i + 1]
        self.count -= 1
        self.places[self.count] = None
        return value


if __name__ == "__main__":
    a = Array(8)
    for value in [42, 17, 68, 25]:
        a.insert(a.count, value)
    a.insert(2, 50)
    print(a.delete(0), list(a.traverse()))   # 42 [17, 50, 68, 25]
