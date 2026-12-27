class DynamicArray:
    def __init__(self, new_size):
        self.places = [None]
        self.size = 0
        self.new_size = new_size            # says how large the next array will be
        self.cost = 0                       # the real cost of all operations so far

    def append(self, item):
        if self.size == len(self.places):   # full: move to a larger array
            larger = [None] * self.new_size(len(self.places))
            for i in range(self.size):
                larger[i] = self.places[i]
                self.cost += 1
            self.places = larger
        self.places[self.size] = item
        self.size += 1
        self.cost += 1


if __name__ == "__main__":
    for new_size in (lambda n: 2 * n, lambda n: n + 2):
        array = DynamicArray(new_size)
        for number in range(1000):
            array.append(number)
        print(array.cost)                   # 2023 if doubled, 251000 with 2 places more
