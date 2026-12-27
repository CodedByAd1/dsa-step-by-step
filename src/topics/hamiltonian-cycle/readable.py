def hamiltonian_cycle(near, start=0):
    """near[v] lists the neighbours of v. Return a round trip through all nodes, or None."""
    n = len(near)
    way = [start]
    used = [False] * n
    used[start] = True

    def extend():
        v = way[-1]
        if len(way) == n:
            return n > 2 and start in near[v]       # is there an edge back?
        for u in near[v]:
            if not used[u]:
                way.append(u)
                used[u] = True
                if extend():
                    return True
                used[u] = False                     # it led nowhere
                way.pop()
        return False

    return way + [start] if extend() else None


if __name__ == "__main__":
    near = [[1, 2], [0, 2, 3, 4], [0, 1, 3, 5], [1, 2, 4, 5], [1, 3], [2, 3]]
    print(hamiltonian_cycle(near))   # [0, 1, 4, 3, 5, 2, 0]
