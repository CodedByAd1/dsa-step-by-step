from collections import defaultdict


def encode(text, window=4096, most=18):
    """Only try places that begin with the same three letters, found in a dictionary."""
    places = defaultdict(list)
    tokens = []
    i = 0
    while i < len(text):
        back = length = 0
        for start in reversed(places[text[i:i + 3]]):
            if start < i - window:
                break                       # all others are even further back
            k = 0
            while k < most and i + k < len(text) - 1 and text[start + k] == text[i + k]:
                k += 1
            if k > length:
                back, length = i - start, k
        tokens.append((back, length, text[i + length]))
        for k in range(i, i + length + 1):
            places[text[k:k + 3]].append(k)
        i += length + 1
    return tokens


def decode(tokens):
    text = []
    for back, length, letter in tokens:
        for _ in range(length):
            text.append(text[-back])
        text.append(letter)
    return "".join(text)


if __name__ == "__main__":
    tokens = encode("BANANABANANA")
    print(*tokens)                          # (0, 0, 'B') (0, 0, 'A') (0, 0, 'N') (2, 3, 'B') (6, 4, 'A')
    print(decode(tokens))                   # BANANABANANA
