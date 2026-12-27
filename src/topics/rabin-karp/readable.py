def rabin_karp(text, word, base=256, prime=1_000_000_007):
    """Return every place where the word begins. Numbers are compared before letters."""
    n, m = len(text), len(word)
    if m > n:
        return []
    want = have = 0
    for i in range(m):
        want = (want * base + ord(word[i])) % prime
        have = (have * base + ord(text[i])) % prime
    lead = pow(base, m - 1, prime)      # what the first letter of the window counts

    places = []
    for start in range(n - m + 1):
        if have == want and text[start:start + m] == word:      # make sure
            places.append(start)
        if start + m < n:               # take the first letter out and put the next one in
            have = (have - ord(text[start]) * lead) % prime
            have = (have * base + ord(text[start + m])) % prime
    return places


if __name__ == "__main__":
    print(rabin_karp("ABABCABABDABABD", "ABABD"))   # [5, 10]
