def build_table(word):
    """Fill each row by copying the row of a shorter state, so nothing is compared."""
    letters = set(word)
    table = [dict.fromkeys(letters, 0)]
    table[0][word[0]] = 1
    shorter = 0                                     # where we would be without the first letter
    for state in range(1, len(word) + 1):
        table.append(dict(table[shorter]))
        if state < len(word):
            table[state][word[state]] = state + 1
            shorter = table[shorter][word[state]]
    return table


def automaton_search(text, word):
    table = build_table(word)
    places = []
    state = 0
    for i, letter in enumerate(text):
        state = table[state].get(letter, 0)
        if state == len(word):
            places.append(i + 1 - len(word))
    return places


if __name__ == "__main__":
    print(automaton_search("ABABCABABDABABD", "ABABD"))   # [5, 10]
