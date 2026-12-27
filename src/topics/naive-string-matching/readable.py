def naive_search(text, word):
    """Return every place where the word begins in the text."""
    places = []
    for start in range(len(text) - len(word) + 1):
        j = 0
        while j < len(word) and text[start + j] == word[j]:
            j += 1
        if j == len(word):              # every letter was the same
            places.append(start)
    return places


if __name__ == "__main__":
    print(naive_search("ABABCABABDABABD", "ABABD"))   # [5, 10]
