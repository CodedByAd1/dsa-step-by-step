"""Runs the string programs in Python on random texts, and checks them against simple methods."""
import random
from helpers import load

random.seed(31)
searches = [
    (load(topic, version), name)
    for topic, name, versions in [
        ("naive-string-matching", "naive_search", ["readable"]),
        ("finite-automaton-matching", "automaton_search", ["readable", "optimized"]),
        ("knuth-morris-pratt", "kmp", ["readable"]),
        ("boyer-moore", "boyer_moore", ["readable", "optimized"]),
        ("rabin-karp", "rabin_karp", ["readable"]),
        ("z-algorithm", "z_search", ["readable"]),
    ]
    for version in versions
]
aho, array, tree, manacher = (load(t, "readable") for t in ("aho-corasick", "suffix-array", "suffix-tree", "manachers-algorithm"))
fast_array, fast_tree = load("suffix-array", "optimized"), load("suffix-tree", "optimized")


def letters(n, kinds):
    return "".join(random.choice("ABCDE"[:kinds]) for _ in range(n))


def places(text, word):
    return [i for i in range(len(text) - len(word) + 1) if text[i:i + len(word)] == word]


for _ in range(600):
    kinds = random.randint(1, 5)
    text = letters(random.randint(1, 40), kinds)
    word = letters(random.randint(1, 6), kinds)
    want = places(text, word)
    for module, name in searches:
        assert getattr(module, name)(text, word) == want, (module, text, word)

    words = list({letters(random.randint(1, 4), kinds) for _ in range(random.randint(1, 5))})
    assert sorted(aho.aho_corasick(text, words)) == sorted((p, w) for w in words for p in places(text, w))

    order = array.suffix_array(text)
    assert order == fast_array.suffix_array(text) == sorted(range(len(text)), key=lambda i: text[i:])
    assert array.find(text, order, word) == want
    assert tree.find(tree.suffix_tree(text), word) == want
    assert fast_tree.suffixes(*fast_tree.suffix_tree(text)) == sorted(f"{text}$"[i:] for i in range(len(text) + 1)), text

    found = manacher.longest_palindrome(text)
    longest = max(j - i for i in range(len(text)) for j in range(i + 1, len(text) + 1) if text[i:j] == text[i:j][::-1])
    assert found in text and found == found[::-1] and len(found) == longest

print("strings ok")
