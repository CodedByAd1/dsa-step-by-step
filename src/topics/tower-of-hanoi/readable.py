def hanoi(k, source, target, spare, moves):
    """Add the moves that bring discs 1 to k from source to target."""
    if k == 0:
        return
    hanoi(k - 1, source, spare, target, moves)      # get the smaller discs out of the way
    moves.append((k, source, target))               # move the largest one
    hanoi(k - 1, spare, target, source, moves)      # put the smaller ones on top of it


if __name__ == "__main__":
    moves = []
    hanoi(3, "A", "C", "B", moves)
    for disc, source, target in moves:
        print(disc, source, target)   # 1 A C, 2 A B, 1 C B, 3 A C, 1 B A, 2 B C, 1 A C
