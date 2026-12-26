from heapq import heappush, heappop


class PriorityQueue:
    """A heap from the standard library. A smaller number is more urgent."""

    def __init__(self):
        self.heap = []
        self.arrivals = 0

    def insert(self, job, priority):
        heappush(self.heap, (priority, self.arrivals, job))    # a tie goes to the earlier arrival
        self.arrivals += 1

    def remove(self):
        if not self.heap:
            raise IndexError("the queue is empty")
        return heappop(self.heap)[2]

    def peek(self):
        if not self.heap:
            raise IndexError("the queue is empty")
        return self.heap[0][2]

    def is_empty(self):
        return not self.heap


if __name__ == "__main__":
    queue = PriorityQueue()
    for job, priority in [("A", 5), ("B", 2), ("C", 8), ("D", 2)]:
        queue.insert(job, priority)
    while not queue.is_empty():
        print(queue.remove())        # B, D, A, C
