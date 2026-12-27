def suffix_array(text):
    """Return the starting places of all suffixes, in the order of a dictionary."""
    return sorted(range(len(text)), key=lambda start: text[start:])


def find(text, order, word):
    """Return every place where the word begins, with two binary searches."""
    def first(later):
        low, high = 0, len(order)
        while low < high:
            middle = (low + high) // 2
            if later(text[order[middle]:order[middle] + len(word)]):
                high = middle
            else:
                low = middle + 1
        return low

    begin = first(lambda part: part >= word)
    end = first(lambda part: part > word)
    return sorted(order[begin:end])


if __name__ == "__main__":
    order = suffix_array("BANANA")
    print(order, find("BANANA", order, "ANA"))   # [5, 3, 1, 0, 4, 2] [1, 3]
