def encode(text):
    """Return a list of numbers. 1 to 26 stand for A to Z, larger ones for words found on the way."""
    book = {chr(64 + i): i for i in range(1, 27)}
    word = ""
    numbers = []
    for letter in text:
        if word + letter in book:
            word += letter                          # the word gets longer
        else:
            numbers.append(book[word])
            book[word + letter] = len(book) + 1     # remember it for next time
            word = letter
    return numbers + [book[word]]


def decode(numbers):
    """Build the same dictionary again, only from the numbers."""
    book = {i: chr(64 + i) for i in range(1, 27)}
    word = book[numbers[0]]
    text = word
    for number in numbers[1:]:
        # A number that is not known yet can only be the last word and its own first letter.
        new = book.get(number, word + word[0])
        text += new
        book[len(book) + 1] = word + new[0]
        word = new
    return text


if __name__ == "__main__":
    numbers = encode("BANANABANANA")
    print(numbers)              # [2, 1, 14, 28, 1, 27, 29, 29]
    print(decode(numbers))      # BANANABANANA
