"""Compares the programs about NP problems and approximation with trying everything."""
import random
from itertools import combinations, permutations, product

from helpers import load

random.seed(8)
pnp = load("p-np-np-hard-and-np-complete", "readable")
sat, sat2 = load("satisfiability-sat-and-3-sat", "readable"), load("satisfiability-sat-and-3-sat", "optimized")
to_clique = load("reduction-3-sat-to-clique", "readable")
to_cover = load("reduction-clique-to-vertex-cover", "readable")
to_tour = load("reduction-hamiltonian-cycle-to-travelling-salesman", "readable")
cover = load("vertex-cover-2-approximation", "readable")
tree, chris = load("travelling-salesman-mst-2-approximation", "readable"), load("travelling-salesman-christofides", "readable")
sets1, sets2 = load("set-cover-greedy-approximation", "readable"), load("set-cover-greedy-approximation", "optimized")
bins1, bins2 = load("bin-packing-first-fit", "readable"), load("bin-packing-first-fit", "optimized")


def holds(literals, clauses):
    return all(any(l in literals for l in c) for c in clauses) and not any("-" + l in literals for l in literals)


for _ in range(400):
    numbers = [random.randint(1, 20) for _ in range(random.randint(0, 8))]
    target = random.randint(0, 60)
    sums = {sum(c) for k in range(len(numbers) + 1) for c in combinations(numbers, k)}
    found = pnp.solve(numbers, target)
    assert (found is not None) == (target in sums) and (found is None or pnp.check(numbers, target, found))

    letters = "ABCDE"[:random.randint(1, 5)]
    clauses = [[random.choice(("", "-")) + v for v in random.sample(letters, random.randint(1, min(3, len(letters))))] for _ in range(random.randint(1, 9))]
    possible = any(holds(s, clauses) for s in product(*[(v, "-" + v) for v in letters]))
    values = sat.solve(clauses, letters)
    assert (values is not None) == possible
    if possible:
        assert holds([v if on else "-" + v for v, on in values.items()], clauses)
    chosen = sat2.solve(clauses)
    assert (chosen is not None) == possible and (not possible or holds(chosen, clauses))
    if len(clauses) < 7:
        chosen = to_clique.solve(clauses)
        assert (chosen is not None) == possible and (not possible or holds(chosen, clauses))

    n = random.randint(3, 6)
    nodes = "ABCDEF"[:n]
    edges = ["".join(e) for e in combinations(nodes, 2) if random.random() < 0.6]
    joined = {frozenset(e) for e in edges}
    clique = to_cover.largest_clique(nodes, edges)
    ok = lambda group: all(frozenset(p) in joined for p in combinations(group, 2))
    assert ok(clique) and len(clique) == max(k for k in range(1, n + 1) if any(map(ok, combinations(nodes, k))))
    around = lambda t: all(frozenset((a, b)) in joined for a, b in zip(t, t[1:] + t[:1]))
    cycle = to_tour.hamiltonian_cycle(nodes, edges)
    assert (cycle is not None) == any(around((nodes[0],) + p) for p in permutations(nodes[1:])) and (cycle is None or around(cycle))
    mine = cover.vertex_cover(edges)
    least = next(k for k in range(n + 1) if any(all(a in c or b in c for a, b in edges) for c in combinations(nodes, k)))
    assert all(a in mine or b in mine for a, b in edges) and len(mine) <= 2 * least

    sets = [set(random.sample(range(9), random.randint(1, 5))) for _ in range(random.randint(1, 7))]
    chosen = sets1.set_cover(sets)
    assert chosen == sets2.set_cover(sets) and set().union(*[sets[i] for i in chosen]) == set().union(*sets)

    capacity = random.randint(1, 20)
    sizes = [random.randint(1, capacity) for _ in range(random.randint(0, 20))]
    plain = bins1.first_fit(sizes, capacity)
    assert sorted(sum(plain, [])) == sorted(sizes) and all(sum(b) <= capacity for b in plain)
    assert bins2.first_fit_decreasing(sizes, capacity) == bins1.first_fit(sorted(sizes, reverse=True), capacity)

for _ in range(150):
    points = [(random.randint(0, 100), random.randint(0, 60)) for _ in range(random.randint(1, 7))]
    best = min(tree.tour_length(points, [0, *p]) for p in permutations(range(1, len(points))))
    for tour, limit in ((tree.short_tour(points), 2), (chris.christofides(points), 1.5)):
        assert sorted(tour) == list(range(len(points))) and tour[0] == 0
        assert best - 1e-9 <= tree.tour_length(points, tour) <= limit * best + 1e-9
print("np ok")
