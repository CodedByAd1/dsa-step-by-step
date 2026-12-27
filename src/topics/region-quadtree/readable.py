def build(pixels, row=0, column=0, size=None):
    """Return "#" or "." for a block of one colour, or a list of its four parts."""
    if size is None:
        size = len(pixels)
    if size == 1:
        return pixels[row][column]
    half = size // 2
    parts = [
        build(pixels, row, column, half),               # top left
        build(pixels, row, column + half, half),        # top right
        build(pixels, row + half, column, half),        # bottom left
        build(pixels, row + half, column + half, half), # bottom right
    ]
    same = isinstance(parts[0], str) and parts.count(parts[0]) == 4
    return parts[0] if same else parts                  # four equal blocks become one


def count_blocks(tree):
    return 1 if isinstance(tree, str) else sum(count_blocks(part) for part in tree)


def pixel(tree, size, row, column):
    """Read one pixel from the tree."""
    while not isinstance(tree, str):
        size //= 2
        tree = tree[2 * (row >= size) + (column >= size)]
        row %= size
        column %= size
    return tree


if __name__ == "__main__":
    picture = ["........", "........", "....####", "....####", "..######", "..######", "..###...", "..###..."]
    tree = build(picture)
    print(count_blocks(tree), pixel(tree, 8, 6, 4))   # 16 #
