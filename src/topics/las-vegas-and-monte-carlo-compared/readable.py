import random


def las_vegas(boxes):
    """Open random boxes until one holds a prize. Always right, but the time is luck."""
    picks = 0
    while True:
        i = random.randrange(len(boxes))
        picks += 1
        if boxes[i]:
            return i, picks


def monte_carlo(boxes, k):
    """Open at most k random boxes. Always fast, but it may miss: then it returns None."""
    for _ in range(k):
        i = random.randrange(len(boxes))
        if boxes[i]:
            return i
    return None


if __name__ == "__main__":
    random.seed(1)
    boxes = [False, True, False, False, True, False, False, True]
    games = 10_000
    picks = sum(las_vegas(boxes)[1] for _ in range(games))
    wins = sum(monte_carlo(boxes, 2) is not None for _ in range(games))
    print(round(picks / games, 1))      # 2.7: picks for each game, and it always wins
    print(round(wins / games, 1))       # 0.6: the share of games that are won with two picks
