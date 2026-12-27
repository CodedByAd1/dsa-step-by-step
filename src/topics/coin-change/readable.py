from math import inf


def coin_change(coins, amount):
    """Return a list with the fewest coins that add up to amount, or None."""
    fewest = [0] + [inf] * amount
    last = [0] * (amount + 1)              # the last coin of the best way to pay
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a and fewest[a - coin] + 1 < fewest[a]:
                fewest[a] = fewest[a - coin] + 1
                last[a] = coin
    if fewest[amount] == inf:
        return None

    paid = []
    while amount > 0:
        paid.append(last[amount])
        amount -= last[amount]
    return paid


if __name__ == "__main__":
    print(coin_change([1, 5, 6], 10))   # [5, 5]
    print(coin_change([4, 7], 9))       # None
