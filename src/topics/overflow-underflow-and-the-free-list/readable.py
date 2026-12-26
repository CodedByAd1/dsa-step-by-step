class ListInMemory:
    """A linked list kept in two arrays. An address is a place in the arrays."""

    def __init__(self, size):
        self.info = [None] * size
        self.link = [i + 1 for i in range(size)]     # every cell is free, and joined to the next
        if size > 0:
            self.link[-1] = None
        self.start = None                            # first node of the list
        self.avail = 0 if size > 0 else None         # first free cell

    def insert_first(self, key):
        if self.avail is None:
            raise OverflowError("no free cell is left")
        new = self.avail
        self.avail = self.link[new]
        self.info[new] = key
        self.link[new] = self.start
        self.start = new

    def _release(self, cell):
        """Put a cell at the front of the free list."""
        self.link[cell] = self.avail
        self.avail = cell

    def delete_first(self):
        if self.start is None:
            raise IndexError("underflow: the list is empty")
        old = self.start
        self.start = self.link[old]
        self._release(old)
        return self.info[old]

    def delete(self, key):
        """Delete the first node that holds key. Return whether there was one."""
        prev, old = None, self.start
        while old is not None and self.info[old] != key:
            prev, old = old, self.link[old]
        if old is None:
            return False
        if prev is None:
            self.start = self.link[old]
        else:
            self.link[prev] = self.link[old]
        self._release(old)
        return True

    def keys(self):
        found, cell = [], self.start
        while cell is not None:
            found.append(self.info[cell])
            cell = self.link[cell]
        return found


if __name__ == "__main__":
    numbers = ListInMemory(3)
    for key in [42, 17, 68]:
        numbers.insert_first(key)
    try:
        numbers.insert_first(25)
    except OverflowError:
        print("overflow")            # overflow
    numbers.delete(17)               # its cell is free again
    numbers.insert_first(25)
    print(numbers.keys())            # [25, 68, 42]
