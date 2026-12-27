def address_by_row(first, size, columns, i, j):
    """Address of A[i][j] if whole rows are stored one after the other."""
    before = i * columns + j        # i full rows, then j more values
    return first + before * size


def address_by_column(first, size, rows, i, j):
    """Address of A[i][j] if whole columns are stored one after the other."""
    before = j * rows + i           # j full columns, then i more values
    return first + before * size


def address(first, size, lengths, place):
    """The same for any number of dimensions, stored row by row."""
    before = 0
    for length, index in zip(lengths, place):
        before = before * length + index
    return first + before * size


if __name__ == "__main__":
    # 3 rows and 4 columns, 4 bytes for each value, starting at address 200.
    print(address_by_row(200, 4, 4, 1, 2))          # 224
    print(address_by_column(200, 4, 3, 1, 2))       # 228
    print(address(200, 4, [2, 3, 4], [1, 0, 2]))    # 256
