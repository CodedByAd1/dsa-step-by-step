def move_table(word):
    """move[j]: how far to go if the letters from j on match and the one before does not."""
    m = len(word)
    move = [0] * (m + 1)
    edge = [0] * (m + 1)                # where the next copy of word[i:] at the end begins
    i, j = m, m + 1
    edge[i] = j
    while i > 0:
        while j <= m and word[i - 1] != word[j - 1]:
            if move[j] == 0:
                move[j] = j - i
            j = edge[j]
        i -= 1
        j -= 1
        edge[i] = j
    j = edge[0]
    for i in range(m + 1):              # otherwise, an end of the word may be its beginning
        if move[i] == 0:
            move[i] = j
        if i == j:
            j = edge[j]
    return move


def boyer_moore(text, word):
    """Use both rules: the one for the wrong letter, and the one for the letters that matched."""
    last = {letter: i for i, letter in enumerate(word)}
    move = move_table(word)
    places = []
    m = len(word)
    start = 0
    while start + m <= len(text):
        j = m - 1
        while j >= 0 and text[start + j] == word[j]:
            j -= 1
        if j < 0:
            places.append(start)
            start += move[0]
        else:
            start += max(move[j + 1], j - last.get(text[start + j], -1))
    return places


if __name__ == "__main__":
    print(boyer_moore("ABABCABABDABABD", "ABABD"))   # [5, 10]
