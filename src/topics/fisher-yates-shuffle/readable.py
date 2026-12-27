import random


def shuffle(cards):
    """Put the cards into a random order. Every order is equally likely."""
    for i in range(len(cards) - 1, 0, -1):
        j = random.randint(0, i)                    # i itself is allowed
        cards[i], cards[j] = cards[j], cards[i]


if __name__ == "__main__":
    random.seed(1)                                  # leave this out for a new order each time
    cards = [1, 2, 3, 4, 5, 6, 7, 8]
    shuffle(cards)
    print(cards)                                    # [4, 7, 2, 6, 8, 1, 5, 3]
