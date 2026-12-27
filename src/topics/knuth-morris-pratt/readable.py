def keep_table(word):
    """keep[i]: how many letters at the end of word[:i + 1] are also the beginning of the word."""
    keep = [0] * len(word)
    k = 0
    for i in range(1, len(word)):
        while k > 0 and word[i] != word[k]:
            k = keep[k - 1]             # fall back to a shorter beginning
        if word[i] == word[k]:
            k += 1
        keep[i] = k
    return keep


def kmp(text, word):
    """Return every place where the word begins in the text."""
    keep = keep_table(word)
    places = []
    k = 0                               # letters of the word that match
    for i, letter in enumerate(text):
        while k > 0 and letter != word[k]:
            k = keep[k - 1]
        if letter == word[k]:
            k += 1
        if k == len(word):
            places.append(i + 1 - k)
            k = keep[k - 1]             # the next find may overlap this one
    return places


if __name__ == "__main__":
    print(kmp("ABABCABABDABABD", "ABABD"))   # [5, 10]
