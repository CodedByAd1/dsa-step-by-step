"""Compares the programs about the analysis of algorithms with simple counting."""
import contextlib
import io
import math
import random
from itertools import product

from helpers import load

random.seed(9)
growth = load("growth-of-functions-o-omega-and-theta", "readable")
cases = load("best-average-and-worst-case", "readable")
rules = load("recurrences-substitution-and-iteration", "readable")
tree = load("recursion-tree-method", "readable")
theorem = load("master-theorem", "readable")
chances = load("probability-distributions-and-expected-cost", "readable")
coins4 = load("design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking", "readable")
lab = load("sorting-time-laboratory-measure-and-plot-running-time", "readable")
multipop = load("amortized-analysis-stack-with-multipop", "readable")
counter = load("amortized-analysis-binary-counter", "readable")
arrays = load("amortized-analysis-dynamic-array", "readable")

for n in range(1, 13):
    halvings = n.bit_length() - 1
    assert (growth.logarithmic(n), growth.linear(n), growth.linearithmic(n)) == (halvings, n, n * halvings)
    assert (growth.quadratic(n), growth.exponential(n)) == (n * n, 2**n)
for n in range(1, 200):
    assert cases.study(cases.sequential_looks, n) == (1, (n + 1) / 2, n)
    best, _, worst = cases.study(cases.binary_looks, n)
    assert best == 1 and worst == n.bit_length()
for rule, formula in rules.RULES.values():
    for n in (1, 2, 4, 8, 16):
        assert math.isclose(rules.follow(rule, n), formula(n))
for a, b, k in product(range(1, 5), range(2, 5), range(3)):
    def T(n):
        return n**k + (a * T(n // b) if n > 1 else 0)
    assert sum(tree.levels(a, b, lambda n: n**k, b**3)) == T(b**3)
for a, b, k in product(range(1, 10), range(2, 10), range(4)):
    p = math.log(a) / math.log(b)
    text = theorem.master(a, b, k)
    assert ("log n" in text) == (abs(p - k) < 1e-9)
    grows = max(p, k)
    shown = text.replace(" log n", "") if text != "log n" else "1"
    assert abs(grows - (0 if shown == "1" else 1 if shown == "n" else float(shown[2:]))) < 0.006, (a, b, k, text)

for _ in range(300):
    wanted = [random.randint(0, 9) for _ in range(random.randint(1, 8))] + [1]
    every = [i for i, w in enumerate(wanted, 1) for _ in range(w)]
    assert math.isclose(chances.expected_cost(wanted), sum(every) / len(every))

    coins = sorted({1, *random.sample(range(2, 10), random.randint(0, 3))}, reverse=True)
    amount = random.randint(1, 11)
    fewest = [0]
    for a in range(1, amount + 1):
        fewest.append(1 + min(fewest[a - c] for c in coins if c <= a))
    for way in (coins4.divide, coins4.greedy, coins4.dynamic, coins4.backtrack):
        used = way(coins, amount)
        assert sum(used) == amount and set(used) <= set(coins)
        assert way is coins4.greedy or len(used) == fewest[amount]

    numbers = [random.randint(0, 50) for _ in range(random.randint(0, 40))]
    assert lab.insertion_sort(numbers[:]) == lab.merge_sort(numbers) == sorted(numbers)

    stack, operations, pushed = multipop.Stack(), random.randint(1, 60), 0
    for _ in range(operations):
        if random.random() < 0.7:
            stack.push(1)
            pushed += 1
        else:
            stack.multipop(random.randint(1, 9))
    assert stack.cost == 2 * pushed - len(stack.items) <= 2 * operations
with contextlib.redirect_stderr(io.StringIO()) as text:
    lab.plot([lab.merge_sort], [10, 20])
assert text.getvalue().count("merge_sort") == 2

bits, changes = [], 0
for value in range(1, 600):
    step = counter.add_one(bits)
    changes += step
    assert step == (value ^ (value - 1)).bit_length() and sum(b << i for i, b in enumerate(bits)) == value
    assert changes < 2 * value
for new_size in (lambda n: 2 * n, lambda n: n + 2):
    array = arrays.DynamicArray(new_size)
    for i in range(300):
        array.append(i)
    assert array.places[:array.size] == list(range(300))
    assert (array.cost < 900) == (new_size(8) == 16)
print("analysis ok")
