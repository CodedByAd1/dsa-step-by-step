def boyer_moore(text, word):
    """Return every place where the word begins. This version uses the rule for the wrong letter only."""
    last = {letter: i for i, letter in enumerate(word)}     # the last place of each letter in the word
    places = []
    m = len(word)
    start = 0
    while start + m <= len(text):
        j = m - 1
        while j >= 0 and text[start + j] == word[j]:        # from right to left
            j -= 1
        if j < 0:
            places.append(start)
            start += 1
        else:
            start += max(1, j - last.get(text[start + j], -1))
    return places


if __name__ == "__main__":
    print(boyer_moore("ABABCABABDABABD", "ABABD"))   # [5, 10]
