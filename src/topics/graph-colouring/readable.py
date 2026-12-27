def fewest_colours(near):
    """near[v] lists the neighbours of v. Return the number of colours and the colour of each node."""
    n = len(near)
    colour = [0] * n                    # 0 means none yet

    def place(v, m):
        if v == n:
            return True
        used = max(colour[:v], default=0)
        for c in range(1, min(m, used + 1) + 1):        # one new colour is as good as another
            if all(colour[u] != c for u in near[v]):
                colour[v] = c
                if place(v + 1, m):
                    return True
                colour[v] = 0
        return False

    m = 1
    while not place(0, m):
        m += 1
    return m, colour


if __name__ == "__main__":
    near = [[1, 2], [0, 2, 3, 4], [0, 1, 4], [1, 4, 5], [1, 2, 3, 5], [3, 4]]
    print(fewest_colours(near))   # (3, [1, 2, 3, 3, 1, 2])
