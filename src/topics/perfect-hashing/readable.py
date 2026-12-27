from random import randint

P = 2_147_483_647                        # a prime larger than every key


def random_rule(m):
    a, b = randint(1, P - 1), randint(0, P - 1)
    return lambda key: (a * key + b) % P % m


class PerfectHash:
    """For keys that never change. No two keys share a place."""

    def __init__(self, keys):
        n = max(1, len(keys))
        # First level: any rule that spreads the keys well enough.
        while True:
            self.group = random_rule(n)
            groups = [[] for _ in range(n)]
            for key in keys:
                groups[self.group(key)].append(key)
            if sum(len(g) ** 2 for g in groups) < 4 * n:
                break
        # Second level: a table of s * s places for a group of s keys.
        self.tables = [self.build(g) for g in groups]

    @staticmethod
    def build(keys):
        m = len(keys) ** 2
        while True:
            rule = random_rule(max(1, m))
            table = [None] * m
            for key in keys:
                p = rule(key)
                if table[p] is not None:
                    break                # a collision, so try another rule
                table[p] = key
            else:
                return rule, table

    def search(self, key):
        rule, table = self.tables[self.group(key)]
        return bool(table) and table[rule(key)] == key


if __name__ == "__main__":
    table = PerfectHash([48, 72, 15, 61, 93, 26, 37])
    print(table.search(26), table.search(50))    # True False
