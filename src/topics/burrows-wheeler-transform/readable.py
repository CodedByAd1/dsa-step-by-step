def transform(text):
    """Sort all rotations of the text and return their last letters. $ marks the end."""
    text += "$"
    rows = sorted(text[i:] + text[:i] for i in range(len(text)))
    return "".join(row[-1] for row in rows)


def restore(last):
    # Sorting the letters gives the first column. sorted() keeps equal letters in order,
    # so home[k] is the row in which the letter last[k] stands in front.
    home = [0] * len(last)
    for row, k in enumerate(sorted(range(len(last)), key=lambda k: last[k])):
        home[k] = row
    text = ""
    row = 0                             # the row that begins with $
    while last[row] != "$":
        text = last[row] + text         # the last letter stands before the first one
        row = home[row]
    return text


if __name__ == "__main__":
    last = transform("BANANA")
    print(last, restore(last))          # ANNB$AA BANANA
