from collections import Counter
from fractions import Fraction


def model(text):
    """Give each letter a part of the line from 0 to 1, as large as its share."""
    parts = {}
    low = Fraction(0)
    for letter, count in sorted(Counter(text).items()):
        high = low + Fraction(count, len(text))
        parts[letter] = (low, high)
        low = high
    return parts


def encode(text, parts):
    low, high = Fraction(0), Fraction(1)
    for letter in text:
        width = high - low
        first, last = parts[letter]
        low, high = low + width * first, low + width * last     # keep only the part of this letter
    digits = 1
    while True:                                                 # the shortest number that is inside
        number = Fraction(-(-low * 10 ** digits // 1), 10 ** digits)
        if number < high:
            return number
        digits += 1


def decode(number, length, parts):
    text = ""
    for _ in range(length):
        for letter, (first, last) in parts.items():
            if first <= number < last:
                text += letter
                number = (number - first) / (last - first)      # stretch this part to the whole line
                break
    return text


if __name__ == "__main__":
    parts = model("BANANA")
    number = encode("BANANA", parts)
    print(float(number), decode(number, 6, parts))              # 0.565 BANANA
