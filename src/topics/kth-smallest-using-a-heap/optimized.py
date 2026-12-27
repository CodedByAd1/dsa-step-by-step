from heapq import heapify, heapreplace


def kth_smallest(a, k):
    """k = 1 asks for the smallest number."""
    # heapq keeps the smallest number on top. With a minus sign
    # in front of every number, that is the largest one.
    numbers = iter(a)
    heap = [-next(numbers) for _ in range(k)]
    heapify(heap)
    for x in numbers:                    # works for a stream of numbers too
        if -x > heap[0]:
            heapreplace(heap, -x)
    return -heap[0]


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))      # 25
