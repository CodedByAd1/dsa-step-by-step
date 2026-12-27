def distance(tile, place):
    """How many moves this tile needs at least: rows plus columns to its goal."""
    return abs(place // 4 - (tile - 1) // 4) + abs(place % 4 - (tile - 1) % 4)


def solve(board):
    """IDA*: search deeper and deeper, and keep only the current way in memory."""
    board = list(board)
    tiles = []

    def search(gap, left, came_from):
        """Return True if solved with `left` or fewer moves, else the smallest limit that could work."""
        need = sum(distance(t, i) for i, t in enumerate(board) if t)
        if need == 0:
            return True
        if need > left:
            return need - left                          # so many moves were missing
        least = 1_000_000
        row, col = divmod(gap, 4)
        for r, c in [(row - 1, col), (row, col + 1), (row + 1, col), (row, col - 1)]:
            place = r * 4 + c
            if not (0 <= r < 4 and 0 <= c < 4) or place == came_from:
                continue
            board[gap], board[place] = board[place], 0
            tiles.append(board[gap])
            result = search(place, left - 1, gap)
            if result is True:
                return True
            tiles.pop()
            board[place], board[gap] = board[gap], 0
            least = min(least, result)
        return least

    limit = 0
    while True:
        result = search(board.index(0), limit, None)
        if result is True:
            return tiles
        limit += result


if __name__ == "__main__":
    print(solve([1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 7, 11, 13, 14, 15, 12]))   # [7, 11, 12]
