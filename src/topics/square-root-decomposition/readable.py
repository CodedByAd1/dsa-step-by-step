from math import isqrt


class SqrtBlocks:
    """Sums of ranges with one sum for each block. Places count from 0."""

    def __init__(self, numbers):
        self.numbers = list(numbers)
        self.size = max(1, isqrt(len(numbers)))
        self.sums = [sum(numbers[i:i + self.size]) for i in range(0, len(numbers), self.size)]

    def query(self, first, last):
        total = 0
        i = first
        while i <= last:
            if i % self.size == 0 and i + self.size - 1 <= last:        # a whole block
                total += self.sums[i // self.size]
                i += self.size
            else:
                total += self.numbers[i]
                i += 1
        return total

    def change(self, place, value):
        self.sums[place // self.size] += value - self.numbers[place]
        self.numbers[place] = value


if __name__ == "__main__":
    blocks = SqrtBlocks([5, 8, 6, 3, 2, 7, 2, 6, 4])
    print(blocks.query(1, 7))   # 34
    blocks.change(3, 9)
    print(blocks.query(1, 7))   # 40
