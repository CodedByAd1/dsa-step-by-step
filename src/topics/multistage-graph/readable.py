from math import inf


def cheapest_way(stages, edges):
    """stages is a list of lists of nodes. The first and the last stage hold one node.

    edges[u] is a list of (v, cost), where v is in the next stage.
    """
    first, last = stages[0][0], stages[-1][0]
    cost = {last: 0}
    following = {}
    for stage in reversed(stages[:-1]):          # work from the end back to the start
        for u in stage:
            cost[u] = inf
            for v, price in edges.get(u, []):
                if price + cost[v] < cost[u]:
                    cost[u] = price + cost[v]
                    following[u] = v
    if cost[first] == inf:
        return inf, []

    way = [first]
    while way[-1] != last:
        way.append(following[way[-1]])
    return cost[first], way


if __name__ == "__main__":
    stages = [["S"], ["A", "B", "C"], ["D", "E"], ["T"]]
    edges = {
        "S": [("A", 4), ("B", 2), ("C", 7)],
        "A": [("D", 8)],
        "B": [("D", 9), ("E", 5)],
        "C": [("E", 1)],
        "D": [("T", 3)],
        "E": [("T", 6)],
    }
    print(cheapest_way(stages, edges))   # (13, ['S', 'B', 'E', 'T'])
