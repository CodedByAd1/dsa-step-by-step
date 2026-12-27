def build_table(word):
    """table[state][letter] is the next state. The state is the number of letters that match."""
    letters = set(word)
    table = []
    for state in range(len(word) + 1):
        row = {}
        for letter in letters:
            read = word[:state] + letter
            size = min(len(word), len(read))
            while not read.endswith(word[:size]):   # the longest beginning that fits at the end
                size -= 1
            row[letter] = size
        table.append(row)
    return table


def automaton_search(text, word):
    table = build_table(word)
    places = []
    state = 0
    for i, letter in enumerate(text):
        state = table[state].get(letter, 0)         # a letter that is not in the word leads to 0
        if state == len(word):
            places.append(i + 1 - len(word))
    return places


if __name__ == "__main__":
    print(automaton_search("ABABCABABDABABD", "ABABD"))   # [5, 10]
