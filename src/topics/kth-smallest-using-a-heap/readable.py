def kth_smallest(a, k):
    """k = 1 asks for the smallest number."""
    heap = a[:k]                         # the k smallest numbers so far
    for i in range(k // 2 - 1, -1, -1):
        sift_down(heap, i)
    for x in a[k:]:
        if x < heap[0]:                  # the top does not belong any more
            heap[0] = x
            sift_down(heap, 0)
    return heap[0]                       # the largest of the k smallest


def sift_down(heap, i):
    """Move heap[i] down until no child is larger."""
    while True:
        child = 2 * i + 1
        if child >= len(heap):
            return
        if child + 1 < len(heap) and heap[child + 1] > heap[child]:
            child += 1                   # take the larger child
        if heap[child] <= heap[i]:
            return
        heap[i], heap[child] = heap[child], heap[i]
        i = child


if __name__ == "__main__":
    numbers = [42, 17, 68, 25, 91, 8]
    print(kth_smallest(numbers, 3))      # 25
