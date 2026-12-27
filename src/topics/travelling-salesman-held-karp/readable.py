from itertools import combinations
from math import inf


def shortest_trip(way):
    """way[a][b] is the length from town a to town b, or inf. The trip starts at town 0."""
    n = len(way)
    if n == 1:
        return 0, [0, 0]
    # best[(towns, last)]: visit all these towns after town 0 and end at last.
    # Each entry holds the length and the town before last.
    best = {(frozenset([e]), e): (way[0][e], 0) for e in range(1, n)}
    for size in range(2, n):
        for towns in combinations(range(1, n), size):
            towns = frozenset(towns)
            for last in towns:
                rest = towns - {last}
                best[towns, last] = min((best[rest, c][0] + way[c][last], c) for c in rest)

    towns = frozenset(range(1, n))
    length, last = min((best[towns, e][0] + way[e][0], e) for e in towns)
    if length == inf:
        return inf, []

    # Walk back from the last town.
    trip = [0]
    while towns:
        trip.append(last)
        towns, last = towns - {last}, best[towns, last][1]
    return length, [0] + trip[:0:-1] + [0]


if __name__ == "__main__":
    way = [
        [0, 10, 15, 20],
        [10, 0, 35, 25],
        [15, 35, 0, 30],
        [20, 25, 30, 0],
    ]
    print(shortest_trip(way))   # (80, [0, 2, 3, 1, 0])
