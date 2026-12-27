def division(key, m):
    return key % m


def multiplication(key, m):
    x = key * 0.6180339887
    fraction = x - int(x)                # only the part after the point
    return int(fraction * m)


def mid_square(key, m):
    digits = len(str(m - 1))             # as many digits as the largest place
    square = str(key * key)
    start = max(0, (len(square) - digits) // 2)
    return int(square[start:start + digits]) % m


def folding(key, m):
    digits = len(str(m - 1))
    text = str(key)
    total = 0
    for i in range(0, len(text), digits):
        total += int(text[i:i + digits])
    return total % m


class Dictionary:
    """Finds the value for a key at once. Colliding keys share a list."""

    def __init__(self, m, hash_function):
        self.places = [[] for _ in range(m)]
        self.hash = hash_function

    def set(self, key, value):
        place = self.places[self.hash(key, len(self.places))]
        for pair in place:
            if pair[0] == key:
                pair[1] = value
                return
        place.append([key, value])

    def get(self, key):
        for k, value in self.places[self.hash(key, len(self.places))]:
            if k == key:
                return value
        return None


if __name__ == "__main__":
    for h in (division, multiplication, mid_square, folding):
        print(h(52418, 97), end=" ")     # 38 10 64 4
    names = Dictionary(97, division)
    names.set(52418, "Asha")
    print(names.get(52418), names.get(52419))    # Asha None
