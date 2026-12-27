def encode(text, window=4096, most=18):
    """Return tokens (steps back, letters to copy, next letter)."""
    tokens = []
    i = 0
    while i < len(text):
        back = length = 0
        for start in range(i - 1, max(-1, i - window - 1), -1):
            k = 0
            while k < most and i + k < len(text) - 1 and text[start + k] == text[i + k]:
                k += 1
            if k > length:                  # a longer copy than before
                back, length = i - start, k
        tokens.append((back, length, text[i + length]))
        i += length + 1
    return tokens


def decode(tokens):
    text = []
    for back, length, letter in tokens:
        for _ in range(length):
            text.append(text[-back])        # one by one, as a copy may run into itself
        text.append(letter)
    return "".join(text)


if __name__ == "__main__":
    tokens = encode("BANANABANANA")
    print(*tokens)                          # (0, 0, 'B') (0, 0, 'A') (0, 0, 'N') (2, 3, 'B') (6, 4, 'A')
    print(decode(tokens))                   # BANANABANANA
