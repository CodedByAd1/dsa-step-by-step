from heapq import heappop, heappush

GOAL = tuple(range(1, 16)) + (0,)       # 0 is the gap


def misplaced(board):
    return sum(tile != 0 and tile != goal for tile, goal in zip(board, GOAL))


def slides(board):
    """Yield each tile next to the gap, and the board after it slides."""
    gap = board.index(0)
    row, col = divmod(gap, 4)
    for r, c in [(row - 1, col), (row, col + 1), (row + 1, col), (row, col - 1)]:
        if 0 <= r < 4 and 0 <= c < 4:
            after = list(board)
            after[gap], after[r * 4 + c] = after[r * 4 + c], 0
            yield after[gap], tuple(after)


def solve(board):
    """Return the tiles to slide, in order. The board must be solvable."""
    board = tuple(board)
    open_boards = [(misplaced(board), 0, board, [])]        # cost, moves (negative), board, tiles
    seen = {board: 0}
    while True:
        _, moves, board, tiles = heappop(open_boards)
        if board == GOAL:
            return tiles
        for tile, after in slides(board):
            made = 1 - moves
            if made < seen.get(after, 1_000_000):
                seen[after] = made
                heappush(open_boards, (made + misplaced(after), -made, after, tiles + [tile]))


if __name__ == "__main__":
    print(solve([1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 7, 11, 13, 14, 15, 12]))   # [7, 11, 12]
