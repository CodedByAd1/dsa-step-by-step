import heapq
from collections import Counter


def huffman_codes(text):
    """Return a dictionary with a code of 0s and 1s for each letter."""
    # Each entry holds a count, a number that settles ties, and a tree.
    # A tree is a letter, or a pair of two trees.
    heap = [(count, i, letter) for i, (letter, count) in enumerate(sorted(Counter(text).items()))]
    heapq.heapify(heap)
    number = len(heap)
    while len(heap) > 1:
        a, _, left = heapq.heappop(heap)        # the two rarest
        b, _, right = heapq.heappop(heap)
        heapq.heappush(heap, (a + b, number, (left, right)))
        number += 1

    codes = {}

    def walk(tree, code):
        if isinstance(tree, tuple):
            walk(tree[0], code + "0")
            walk(tree[1], code + "1")
        else:
            codes[tree] = code or "0"           # a text with only one letter

    walk(heap[0][2], "")
    return codes


def encode(text, codes):
    return "".join(codes[letter] for letter in text)


def decode(bits, codes):
    letters = {code: letter for letter, code in codes.items()}
    text = code = ""
    for bit in bits:
        code += bit
        if code in letters:                     # no code is the start of another
            text += letters[code]
            code = ""
    return text


if __name__ == "__main__":
    codes = huffman_codes("ABRACADABRA")
    bits = encode("ABRACADABRA", codes)
    print(len(bits), decode(bits, codes))       # 23 ABRACADABRA
