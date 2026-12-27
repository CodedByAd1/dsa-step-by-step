from collections import deque
from math import inf


class Dinic:
    def __init__(self, n):
        self.graph = [[] for _ in range(n)]    # the numbers of the edges that start at each node
        self.to = []
        self.free = []                         # how much more can go along each edge

    def add_edge(self, u, v, capacity):
        """Edge i goes forward. Edge i ^ 1 is the way back, with nothing to take back yet."""
        for start, end, space in ((u, v, capacity), (v, u, 0)):
            self.graph[start].append(len(self.to))
            self.to.append(end)
            self.free.append(space)

    def find_levels(self, source):
        self.level = [None] * len(self.graph)
        self.level[source] = 0
        queue = deque([source])
        while queue:
            u = queue.popleft()
            for i in self.graph[u]:
                if self.free[i] > 0 and self.level[self.to[i]] is None:
                    self.level[self.to[i]] = self.level[u] + 1
                    queue.append(self.to[i])

    def send(self, u, sink, amount):
        """Send up to `amount` from u to the sink, going up one level with each edge."""
        if u == sink:
            return amount
        while self.next[u] < len(self.graph[u]):
            i = self.graph[u][self.next[u]]
            v = self.to[i]
            if self.free[i] > 0 and self.level[v] == self.level[u] + 1:
                sent = self.send(v, sink, min(amount, self.free[i]))
                if sent:
                    self.free[i] -= sent
                    self.free[i ^ 1] += sent
                    return sent
            self.next[u] += 1                  # nothing gets through here in this phase
        return 0

    def max_flow(self, source, sink):
        total = 0
        while True:
            self.find_levels(source)
            if self.level[sink] is None:
                return total
            self.next = [0] * len(self.graph)  # for each node, the edge to try next
            while sent := self.send(source, sink, inf):
                total += sent


if __name__ == "__main__":
    network = Dinic(4)
    for u, v, c in [(0, 1, 8), (0, 2, 5), (1, 2, 4), (1, 3, 3), (2, 3, 9)]:
        network.add_edge(u, v, c)
    print(network.max_flow(0, 3))              # 12
