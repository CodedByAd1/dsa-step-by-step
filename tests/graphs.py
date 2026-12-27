"""Runs the Python programs for graphs against separate, simpler methods."""
import itertools, math, random
from helpers import load

random.seed(9)
inf = math.inf
READ, BOTH = ("readable",), ("readable", "optimized")


def versions(topic, names=READ):
    return [load(topic, v) for v in names]


def lists(n, edges, both):
    out = {u: [] for u in range(n)}
    for a, b, *_ in edges:
        out[a].append(b)
        if both: out[b].append(a)
    return out


def weighted(n, edges, both):
    out = {u: [] for u in range(n)}
    for a, b, w in edges:
        out[a].append((b, w))
        if both: out[b].append((a, w))
    return out


def shortest(n, edges, both):
    """All distances, or None with a negative cycle."""
    all_edges = edges + ([(b, a, w) for a, b, w in edges] if both else [])
    table = [[0 if i == j else inf for j in range(n)] for i in range(n)]
    for row in table:
        for turn in range(n + 1):
            better = [(a, b, w) for a, b, w in all_edges if row[a] + w < row[b]]
            if not better: break
            for a, b, w in better: row[b] = min(row[b], row[a] + w)
        else:
            return None
    return table


def parts(n, edges, gone=()):
    reach = shortest(n, [(a, b, 1) for a, b, *_ in edges if a not in gone and b not in gone], True)
    return len({min(v for v in range(n) if reach[u][v] < inf) for u in range(n) if u not in gone})


def random_edges(n, chance, low=1, high=9, one_way=False):
    pairs = itertools.permutations(range(n), 2) if one_way else itertools.combinations(range(n), 2)
    picked = [p for p in pairs if random.random() < chance]
    random.shuffle(picked)
    if one_way: picked = [p for i, p in enumerate(picked) if random.random() < 0.9 or p[::-1] not in picked[:i]]
    return [(*p, random.randint(low, high)) for p in picked]


terms, = versions("graph-terms-directed-multigraph-weighted")
store, compact = versions("graph-representations-adjacency-matrix-and-list", BOTH)
bfs, = versions("breadth-first-search")
dfs = versions("depth-first-search", BOTH)
comps, = versions("connected-components")
cycles, = versions("cycle-detection")
two, = versions("bipartite-check")
cuts, = versions("articulation-points-and-bridges")
blocks, = versions("biconnected-components")
euler, = versions("euler-path-and-circuit-hierholzer")
arrays, heaps = versions("dijkstra-array-version") + versions("dijkstra-heap-version")
prim, kruskal, boruvka = [load(f"{x}-algorithm", "readable") for x in ("prims", "kruskals", "boruvkas")]
walks = 0
for t in range(500):
    n = random.randint(1, 7)
    edges = random_edges(n, random.choice((0.2, 0.35, 0.6)))
    pairs = [e[:2] for e in edges]
    graph, steps = lists(n, edges, True), shortest(n, [(a, b, 1) for a, b in pairs], True)
    together = lambda u, v: steps[u][v] < inf
    whole = parts(n, edges)

    matrix = store.to_matrix(n, pairs)
    assert matrix == [[int(b in graph[a]) for b in range(n)] for a in range(n)] and store.to_lists(n, pairs) == list(graph.values())
    first, targets = compact.to_compact(n, pairs)
    assert [targets[first[u]:first[u + 1]] for u in range(n)] == list(graph.values())
    assert all(sorted(terms.neighbours(pairs, u)) == sorted(graph[u]) and terms.degree(pairs, u) == len(graph[u]) for u in range(n))
    assert terms.is_connected(pairs, list(range(n))) == (whole == 1)
    walk = [random.randrange(n) for _ in range(random.randint(1, 4))]
    assert terms.is_path(pairs, walk) == (len(set(walk)) == len(walk) and all(b in graph[a] for a, b in zip(walk, walk[1:])))

    assert bfs.bfs(graph, 0) == {v: steps[0][v] for v in range(n) if together(0, v)}
    orders = [d.dfs(graph, 0) for d in dfs]
    assert orders[0] == orders[1] and sorted(orders[0]) == [v for v in range(n) if together(0, v)]
    for i, u in enumerate(orders[0][1:], 1):   # each node hangs on the last visited one that still had a new neighbour
        before = [v for v in orders[0][:i] if any(x not in orders[0][:i] for x in graph[v])]
        assert u in graph[before[-1]]
    number = comps.components(graph)
    assert all((number[u] == number[v]) == together(u, v) for u in range(n) for v in range(n)) and set(number.values()) == set(range(1, whole + 1))
    assert cycles.has_cycle(graph) == (len(edges) > n - whole)
    colour = two.two_colours(graph)
    assert (colour is not None) == any(all(c[a] != c[b] for a, b in pairs) for c in itertools.product((0, 1), repeat=n))
    assert colour is None or all(colour[a] != colour[b] for a, b in pairs)

    cut_nodes, bridges = cuts.cut_nodes_and_bridges(graph)
    assert cut_nodes == [u for u in range(n) if graph[u] and parts(n, edges, (u,)) > whole]
    assert sorted(tuple(sorted(b)) for b in bridges) == sorted(tuple(sorted(e[:2])) for e in edges if parts(n, [f for f in edges if f != e]) > whole)
    found = [{frozenset(e) for e in c} for c in blocks.biconnected_components(graph)]
    assert sorted(map(sorted, (e for c in found for e in c))) == sorted(map(sorted, pairs))
    for e, f in itertools.combinations(pairs, 2):
        # Two edges belong together unless some node cuts them off from each other.
        def split(x):
            reach = shortest(n, [g for g in edges if x not in g[:2]], True)
            u, v = [next(a for a in g if a != x) for g in (e, f)]
            return reach[u][v] == inf
        assert any({frozenset(e), frozenset(f)} <= c for c in found) == (not any(split(x) for x in range(n)))

    walk = euler.euler_walk(n, pairs)
    odd = sum(len(graph[u]) % 2 for u in range(n))
    possible = bool(edges) and odd <= 2 and parts(n, edges, [u for u in range(n) if not graph[u]]) == 1
    assert (walk is not None) == possible
    if walk: walks += 1; assert sorted(map(sorted, zip(walk, walk[1:]))) == sorted(map(sorted, pairs))

    far, roads = shortest(n, edges, True), weighted(n, edges, True)
    for d in (arrays, heaps):
        distance, previous = d.dijkstra(roads, 0)
        assert list(distance.values()) == far[0]
        assert all(p is None or (v, distance[v] - distance[p]) in roads[p] for v, p in previous.items())
    size = n - whole
    best = min(sum(e[2] for e in tree) for tree in itertools.combinations(edges, size) if parts(n, tree) == whole) if len(edges) < 12 else None
    for tree, total in (kruskal.kruskal(n, edges), boruvka.boruvka(n, edges)):
        assert len(tree) == size and parts(n, tree) == whole and (best is None or total == best)
        best = total
    if whole == 1:
        tree, total = prim.prim(roads, 0)
        assert len(tree) == size and parts(n, tree) == 1 and total == best
assert walks > 40

warshall = versions("path-matrix-warshalls-algorithm", BOTH)
sorts = [load(f"topological-sort-{x}", "readable") for x in ("dfs", "kahn")]
strong = [load(f"strongly-connected-components-{x}", "readable") for x in ("kosaraju", "tarjan")]
bellman = versions("bellman-ford", BOTH)
dag, floyd, johnson = [load(x, "readable") for x in ("shortest-paths-in-a-dag", "floyd-warshall", "johnsons-algorithm")]
bad = 0
for t in range(600):
    n = random.randint(1, 6)
    edges = random_edges(n, random.choice((0.15, 0.3, 0.5)), -6 if t % 2 else 0, 9, True)
    graph, steps = lists(n, edges, False), shortest(n, [(a, b, 1) for a, b, _ in edges], False)
    after = [[any(steps[x][v] < inf for x in graph[u]) for v in range(n)] for u in range(n)]
    cyclic = any(after[u][u] for u in range(n))
    for w in warshall: assert w.path_matrix([[int(b in graph[a]) for b in range(n)] for a in range(n)]) == after
    assert cycles.has_directed_cycle(graph) == cyclic
    assert all(terms.in_degree([e[:2] for e in edges], u) == sum(u in g for g in graph.values()) and terms.out_degree([e[:2] for e in edges], u) == len(graph[u]) for u in range(n))
    for s in sorts:
        order = s.topological_sort(graph)
        assert order is None if cyclic else sorted(order) == list(range(n)) and all(order.index(a) < order.index(b) for a, b, _ in edges)
    want = sorted({tuple(v for v in range(n) if steps[u][v] < inf and steps[v][u] < inf) for u in range(n)})
    for s in strong: assert sorted(tuple(sorted(c)) for c in s.strong_components(graph)) == want
    far = shortest(n, edges, False)
    if not cyclic: assert list(dag.shortest_paths(weighted(n, edges, False), 0).values()) == far[0]
    assert floyd.floyd_warshall(n, edges) == far and johnson.johnson(n, edges) == far
    # Only a cycle that the start can reach matters to Bellman-Ford.
    near = [e for e in edges if steps[0][e[0]] < inf]
    from_start = shortest(n, near, False)
    for b in bellman: assert b.bellman_ford(n, edges, 0) == (from_start and from_start[0])
    bad += far is None
assert bad > 40

star = load("a-star-search", "readable")
for t in range(300):
    n = random.randint(2, 7)
    place = [(random.randint(0, 9), random.randint(0, 9)) for _ in range(n)]
    edges = [(a, b, math.ceil(math.dist(place[a], place[b])) + random.choice((0, 0, 1, 4))) for a, b, _ in random_edges(n, 0.5)]
    found, far = star.a_star(weighted(n, edges, True), place, 0, n - 1), shortest(n, edges, True)[0][n - 1]
    assert (found[0] if found else inf) == far
    if found: assert found[1][0] == 0 and found[1][-1] == n - 1 and sum(dict(weighted(n, edges, True)[a])[b] for a, b in zip(found[1], found[1][1:])) == far

flows = [load(f"maximum-flow-{x}", "readable") for x in ("ford-fulkerson", "edmonds-karp")]
dinic = load("maximum-flow-dinic", "readable")
for t in range(300):
    n = random.randint(2, 7)
    edges = random_edges(n, random.choice((0.25, 0.5)), 1, 12, True)
    inner = range(1, n - 1)
    cut = min(sum(c for a, b, c in edges if a in side and b not in side) for k in range(n - 1) for rest in itertools.combinations(inner, k) for side in [{0, *rest}])
    network = dinic.Dinic(n)
    for e in edges: network.add_edge(*e)
    assert cut == network.max_flow(0, n - 1) and all(f.max_flow(n, edges, 0, n - 1) == cut for f in flows)

matchers = [load(f"bipartite-matching-{x}", "readable") for x in ("augmenting-paths", "hopcroft-karp")]
for t in range(500):
    left, right = random.randint(1, 5), random.randint(1, 5)
    fits = {a: random.sample(range(right), random.randint(0, min(3, right))) for a in range(left)}
    most = max(sum(b is not None for b in pick) for pick in itertools.product(*([None, *fits[a]] for a in fits)) if len({b for b in pick if b is not None}) == sum(b is not None for b in pick))
    for m in matchers:
        pairs = m.maximum_matching(fits)
        assert len(pairs) == most == len(set(pairs.values())) and all(b in fits[a] for a, b in pairs.items())

for h in versions("assignment-problem-hungarian-method", BOTH):
    for t in range(300):
        n = random.randint(1, 6)
        cost = [[random.randint(0, random.choice((4, 50))) for _ in range(n)] for _ in range(n)]
        chosen = h.hungarian(cost)
        assert sorted(chosen) == list(range(n))
        assert sum(cost[r][c] for r, c in enumerate(chosen)) == min(sum(cost[r][c] for r, c in enumerate(p)) for p in itertools.permutations(range(n)))
print("graphs ok")
