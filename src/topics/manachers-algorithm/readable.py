def longest_palindrome(text):
    """Return the longest part that reads the same in both directions."""
    s = "#" + "#".join(text) + "#"      # now every palindrome has one middle
    reach = [0] * len(s)                # how far it goes to each side of its middle
    mid = right = 0                     # the palindrome that reaches furthest to the right
    for i in range(len(s)):
        if i < right:
            reach[i] = min(reach[2 * mid - i], right - i)       # known from its twin
        while i - reach[i] > 0 and i + reach[i] + 1 < len(s) and s[i - reach[i] - 1] == s[i + reach[i] + 1]:
            reach[i] += 1
        if i + reach[i] > right:
            mid, right = i, i + reach[i]
    best = max(range(len(s)), key=lambda i: reach[i])
    start = (best - reach[best]) // 2
    return text[start:start + reach[best]]


if __name__ == "__main__":
    print(longest_palindrome("BANANAS"))   # ANANA
