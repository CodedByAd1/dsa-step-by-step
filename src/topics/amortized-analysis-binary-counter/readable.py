def add_one(bits):
    """Add 1 to a binary number, with the smallest bit first. Say how many bits have changed."""
    i = 0
    while i < len(bits) and bits[i] == 1:
        bits[i] = 0
        i += 1
    if i == len(bits):
        bits.append(1)
    else:
        bits[i] = 1
    return i + 1


if __name__ == "__main__":
    bits = []
    changes = [add_one(bits) for _ in range(1000)]
    print(changes[:8])                      # [1, 2, 1, 3, 1, 2, 1, 4]
    print(max(changes), sum(changes))       # 10 1994: less than 2 for each step
