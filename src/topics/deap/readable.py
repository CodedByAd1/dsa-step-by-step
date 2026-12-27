class Deap:
    """A min heap below position 1 and a max heap below position 2. Position 0 stays empty.

    Each place in the min heap has a partner in the max heap, and its key is never larger.
    """

    def __init__(self):
        self.a = [None]

    def __len__(self):
        return len(self.a) - 1

    def smallest(self):
        return self.a[1]

    def largest(self):
        return self.a[2] if len(self) > 1 else self.a[1]

    def insert(self, key):
        self.a.append(key)
        self._settle(len(self.a) - 1)

    def remove_smallest(self):
        return self._remove(1)

    def remove_largest(self):
        return self._remove(2 if len(self) > 1 else 1)

    @staticmethod
    def _in_max_heap(i):
        while i > 2:
            i = (i - 1) // 2
        return i == 2

    def _partner(self, i):
        """The place in the other heap that belongs to place i, or 0."""
        n = len(self.a)
        half = 2 ** ((i + 1).bit_length() - 2)     # how many places one heap has on this level
        if not self._in_max_heap(i):
            return i + half if i + half < n else (i + half - 1) // 2
        twin = i - half
        # Children of the twin with no place opposite them belong to place i as well.
        lonely = [c for c in (2 * twin + 1, 2 * twin + 2) if c < n <= c + 2 * half]
        return max(lonely, key=lambda c: self.a[c]) if lonely else twin

    def _settle(self, i):
        """Move a[i] to the right heap, and then up to its place."""
        a = self.a
        in_max = self._in_max_heap(i)
        partner = self._partner(i)
        if partner and (a[i] < a[partner] if in_max else a[i] > a[partner]):
            a[i], a[partner] = a[partner], a[i]
            i = partner
            in_max = not in_max
        while i > 2:
            parent = (i - 1) // 2
            if a[i] <= a[parent] if in_max else a[i] >= a[parent]:
                break
            a[i], a[parent] = a[parent], a[i]
            i = parent

    def _remove(self, i):
        a = self.a
        answer = a[i]
        key = a.pop()                              # the last key needs a new place
        if i == len(a):
            return answer                          # it was the one to remove
        choose = max if self._in_max_heap(i) else min
        while 2 * i + 1 < len(a):                  # move the empty place down
            children = range(2 * i + 1, min(2 * i + 3, len(a)))
            child = choose(children, key=lambda c: a[c])
            a[i] = a[child]
            i = child
        a[i] = key
        self._settle(i)
        return answer


if __name__ == "__main__":
    deap = Deap()
    for key in [5, 45, 10, 8, 25, 40]:
        deap.insert(key)
    print(deap.remove_smallest(), deap.remove_largest(), deap.smallest(), deap.largest())   # 5 45 8 40
