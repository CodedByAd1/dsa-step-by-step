import heapq


def optimal_merge(sizes):
    """Return how many records are moved when the files are merged in the best order."""
    heap = list(sizes)
    heapq.heapify(heap)
    moved = 0
    while len(heap) > 1:
        a = heapq.heappop(heap)         # the two smallest files
        b = heapq.heappop(heap)
        moved += a + b
        heapq.heappush(heap, a + b)     # the merged file waits like the others
    return moved


if __name__ == "__main__":
    print(optimal_merge([20, 30, 10, 5, 30]))   # 205
