def vertex_cover(edges):
    """A group of nodes that touches every edge. At most twice as large as the smallest one."""
    cover = set()
    for u, v in edges:
        if u not in cover and v not in cover:
            cover |= {u, v}                 # one of them is needed, so take both
    return cover


if __name__ == "__main__":
    edges = ["AC", "BC", "CD", "CF", "DF", "EF", "FG", "FH", "GH"]
    print(sorted(vertex_cover(edges)))      # ['A', 'C', 'D', 'F', 'G', 'H']
