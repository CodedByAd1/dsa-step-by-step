def divide(coins, amount):
    """Divide and conquer: cut the amount in two, and solve both parts."""
    if amount in coins:
        return [amount]
    cuts = [divide(coins, left) + divide(coins, amount - left) for left in range(1, amount // 2 + 1)]
    return min(cuts, key=len)


def greedy(coins, amount):
    """Always take the largest coin that fits. This is quick, but not always the best."""
    used = []
    for coin in sorted(coins, reverse=True):
        while amount >= coin:
            used.append(coin)
            amount -= coin
    return used


def dynamic(coins, amount):
    """Solve each amount once, from small to large, and look up the smaller ones."""
    best = [[]]
    for a in range(1, amount + 1):
        best.append(min((best[a - coin] + [coin] for coin in coins if coin <= a), key=len))
    return best[amount]


def backtrack(coins, amount, used=(), best=None):
    """Try each coin, go on, and come back. Give up a way that cannot be better."""
    if amount == 0:
        return list(used)
    if best is not None and len(used) + 1 >= len(best):
        return best
    for i, coin in enumerate(coins):
        if coin <= amount:
            best = backtrack(coins[i:], amount - coin, (*used, coin), best)
    return best


if __name__ == "__main__":
    coins = [4, 3, 1]                   # coin 1 must be there, so that every amount can be paid
    print(divide(coins, 6))             # [3, 3]
    print(greedy(coins, 6))             # [4, 1, 1]: not the best
    print(dynamic(coins, 6))            # [3, 3]
    print(backtrack(coins, 6))          # [3, 3]
