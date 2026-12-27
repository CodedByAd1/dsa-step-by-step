def z_numbers(s):
    """z[i]: how many letters from place i on are the same as the beginning of s."""
    z = [0] * len(s)
    left = right = 0                    # the copy of the beginning that reaches furthest: s[left:right]
    for i in range(1, len(s)):
        if i < right:
            z[i] = min(z[i - left], right - i)          # known from its twin
        while i + z[i] < len(s) and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > right:
            left, right = i, i + z[i]
    return z


def z_search(text, word):
    m = len(word)
    z = z_numbers(word + "#" + text)    # # must not be in the text or the word
    return [i - m - 1 for i in range(m + 1, len(z)) if z[i] == m]


if __name__ == "__main__":
    print(z_search("ABABCABABDABABD", "ABABD"))   # [5, 10]
