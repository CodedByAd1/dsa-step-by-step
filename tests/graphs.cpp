// Runs the C++ programs for graphs against separate, simpler methods.
// The headers come first, so that including a program inside a namespace adds only its own code.
#include <algorithm>
#include <bitset>
#include <climits>
#include <cmath>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <map>
#include <numeric>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>
#define main demo
namespace terms {
#include "../src/topics/graph-terms-directed-multigraph-weighted/readable.cpp"
}
namespace store1 {
#include "../src/topics/graph-representations-adjacency-matrix-and-list/readable.cpp"
}
namespace store2 {
#include "../src/topics/graph-representations-adjacency-matrix-and-list/optimized.cpp"
}
namespace warshall1 {
#include "../src/topics/path-matrix-warshalls-algorithm/readable.cpp"
}
namespace warshall2 {
#include "../src/topics/path-matrix-warshalls-algorithm/optimized.cpp"
}
namespace bfs {
#include "../src/topics/breadth-first-search/readable.cpp"
}
namespace dfs1 {
#include "../src/topics/depth-first-search/readable.cpp"
}
namespace dfs2 {
#include "../src/topics/depth-first-search/optimized.cpp"
}
namespace comps {
#include "../src/topics/connected-components/readable.cpp"
}
namespace cycles {
#include "../src/topics/cycle-detection/readable.cpp"
}
namespace two {
#include "../src/topics/bipartite-check/readable.cpp"
}
namespace topo1 {
#include "../src/topics/topological-sort-dfs/readable.cpp"
}
namespace topo2 {
#include "../src/topics/topological-sort-kahn/readable.cpp"
}
namespace kosaraju {
#include "../src/topics/strongly-connected-components-kosaraju/readable.cpp"
}
namespace tarjan {
#include "../src/topics/strongly-connected-components-tarjan/readable.cpp"
}
namespace cuts {
#include "../src/topics/articulation-points-and-bridges/readable.cpp"
}
namespace blocks {
#include "../src/topics/biconnected-components/readable.cpp"
}
namespace euler {
#include "../src/topics/euler-path-and-circuit-hierholzer/readable.cpp"
}
namespace dag {
#include "../src/topics/shortest-paths-in-a-dag/readable.cpp"
}
namespace arrays {
#include "../src/topics/dijkstra-array-version/readable.cpp"
}
namespace heaps {
#include "../src/topics/dijkstra-heap-version/readable.cpp"
}
namespace bellman1 {
#include "../src/topics/bellman-ford/readable.cpp"
}
namespace bellman2 {
#include "../src/topics/bellman-ford/optimized.cpp"
}
namespace floyd {
#include "../src/topics/floyd-warshall/readable.cpp"
}
namespace johnson {
#include "../src/topics/johnsons-algorithm/readable.cpp"
}
namespace star {
#include "../src/topics/a-star-search/readable.cpp"
}
namespace prim {
#include "../src/topics/prims-algorithm/readable.cpp"
}
namespace kruskal {
#include "../src/topics/kruskals-algorithm/readable.cpp"
}
namespace boruvka {
#include "../src/topics/boruvkas-algorithm/readable.cpp"
}
namespace flow1 {
#include "../src/topics/maximum-flow-ford-fulkerson/readable.cpp"
}
namespace flow2 {
#include "../src/topics/maximum-flow-edmonds-karp/readable.cpp"
}
namespace flow3 {
#include "../src/topics/maximum-flow-dinic/readable.cpp"
}
namespace match1 {
#include "../src/topics/bipartite-matching-augmenting-paths/readable.cpp"
}
namespace match2 {
#include "../src/topics/bipartite-matching-hopcroft-karp/readable.cpp"
}
namespace hungary1 {
#include "../src/topics/assignment-problem-hungarian-method/readable.cpp"
}
namespace hungary2 {
#include "../src/topics/assignment-problem-hungarian-method/optimized.cpp"
}
#undef main

#define CHECK(...) do { if (!(__VA_ARGS__)) { std::cerr << "failed at line " << __LINE__ << ": " #__VA_ARGS__ "\n"; std::exit(1); } } while (0)

std::mt19937 rnd(9);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }

const int INF = INT_MAX;
struct Arc { int a, b, w; };
using Arcs = std::vector<Arc>;
using Lists = std::vector<std::vector<int>>;

Arcs randomArcs(int n, int percent, int low, int high, bool oneWay) {
    Arcs arcs;
    for (int a = 0; a < n; a++) for (int b = oneWay ? 0 : a + 1; b < n; b++) {
        if (a != b && pick(1, 100) <= percent) arcs.push_back({a, b, pick(low, high)});
    }
    std::shuffle(arcs.begin(), arcs.end(), rnd);
    return arcs;
}
Lists lists(int n, const Arcs& arcs, bool both) {
    Lists out(n);
    for (auto [a, b, w] : arcs) { out[a].push_back(b); if (both) out[b].push_back(a); }
    return out;
}
// Every program has its own Edge type. {to, length} or {from, to, length}.
template <class Edge> std::vector<std::vector<Edge>> roads(int n, const Arcs& arcs, bool both) {
    std::vector<std::vector<Edge>> out(n);
    for (auto [a, b, w] : arcs) { out[a].push_back({b, w}); if (both) out[b].push_back({a, w}); }
    return out;
}
template <class Edge> std::vector<Edge> as(const Arcs& arcs) {
    std::vector<Edge> out;
    for (auto [a, b, w] : arcs) out.push_back({a, b, w});
    return out;
}
// All distances. False with a negative cycle.
bool shortest(int n, const Arcs& arcs, bool both, Lists& table) {
    table.assign(n, std::vector<int>(n, INF));
    for (int s = 0; s < n; s++) {
        auto& row = table[s];
        row[s] = 0;
        for (int turn = 0;; turn++) {
            bool changed = false;
            auto use = [&](int a, int b, int w) { if (row[a] != INF && row[a] + w < row[b]) { row[b] = row[a] + w; changed = true; } };
            for (auto [a, b, w] : arcs) { use(a, b, w); if (both) use(b, a, w); }
            if (!changed) break;
            if (turn > n) return false;
        }
    }
    return true;
}
Lists stepsOf(int n, Arcs arcs, bool both) {
    for (Arc& e : arcs) e.w = 1;
    Lists table;
    shortest(n, arcs, both, table);
    return table;
}
int parts(int n, const Arcs& arcs, int gone = -1) {
    Arcs left;
    for (Arc e : arcs) if (e.a != gone && e.b != gone) left.push_back(e);
    Lists steps = stepsOf(n, left, true);
    int count = 0;
    for (int u = 0; u < n; u++) {
        bool first = u != gone;
        for (int v = 0; v < u; v++) if (steps[u][v] != INF) first = false;
        count += first;
    }
    return count;
}
Arcs without(const Arcs& arcs, size_t i) { Arcs out = arcs; out.erase(out.begin() + (long)i); return out; }

void bothWays() {
    int walks = 0;
    for (int t = 0; t < 1500; t++) {
        int n = pick(1, 7);
        Arcs arcs = randomArcs(n, t % 3 ? 30 : 55, 1, 9, false);
        std::vector<std::pair<int, int>> pairs;
        for (Arc e : arcs) pairs.push_back({e.a, e.b});
        Lists graph = lists(n, arcs, true), steps = stepsOf(n, arcs, true);
        int whole = parts(n, arcs), m = (int)arcs.size();

        Lists matrix = store1::toMatrix(n, pairs);
        CHECK(store1::toLists(n, pairs) == graph);
        store2::CompactGraph compact(n, pairs);
        terms::Edges named;
        for (auto [a, b] : pairs) named.push_back({char('A' + a), char('A' + b)});
        std::string all;
        for (int u = 0; u < n; u++) all += char('A' + u);
        CHECK(terms::isConnected(named, all) == (whole == 1));
        for (int u = 0; u < n; u++) {
            for (int v = 0; v < n; v++) CHECK(matrix[u][v] == std::count(graph[u].begin(), graph[u].end(), v));
            CHECK(std::vector<int>(compact.targets.begin() + compact.first[u], compact.targets.begin() + compact.first[u + 1]) == graph[u]);
            CHECK(terms::degree(named, char('A' + u)) == (int)graph[u].size());
        }

        std::vector<int> levels = bfs::bfs(graph, 0), order = dfs1::dfs(graph, 0), number = comps::components(graph);
        CHECK(order == dfs2::dfs(graph, 0));
        std::set<int> seen(order.begin(), order.end());
        CHECK(seen.size() == order.size());
        for (int v = 0; v < n; v++) {
            CHECK(levels[v] == (steps[0][v] == INF ? -1 : steps[0][v]) && seen.count(v) == (steps[0][v] != INF));
            for (int u = 0; u < n; u++) CHECK((number[u] == number[v]) == (steps[u][v] != INF));
        }
        CHECK(cycles::hasCycle(graph) == (m > n - whole));
        bool possible = false;
        for (int k = 0; k < (1 << n); k++) {
            bool fine = true;
            for (auto [a, b] : pairs) fine = fine && ((k >> a ^ k >> b) & 1);
            possible = possible || fine;
        }
        std::vector<int> colour;
        CHECK(two::twoColours(graph, colour) == possible);
        if (possible) for (auto [a, b] : pairs) CHECK(colour[a] + colour[b] == 1);

        cuts::CutFinder finder(graph);
        std::set<std::pair<int, int>> bridges;
        for (auto [a, b] : finder.bridges) bridges.insert({std::min(a, b), std::max(a, b)});
        CHECK(bridges.size() == finder.bridges.size());
        for (int i = 0; i < m; i++) CHECK(bridges.count(pairs[i]) == (parts(n, without(arcs, i)) > whole));
        for (int u = 0; u < n; u++) CHECK(finder.isCut[u] == (!graph[u].empty() && parts(n, arcs, u) > whole));
        blocks::BlockFinder found(graph);
        std::map<std::pair<int, int>, int> block;
        for (size_t k = 0; k < found.components.size(); k++) for (auto [a, b] : found.components[k]) block[{std::min(a, b), std::max(a, b)}] = (int)k;
        CHECK((int)block.size() == m);
        for (int x = 0; x < n; x++) {
            // Without x, edges in one block still hang together.
            Arcs left;
            for (Arc e : arcs) if (e.a != x && e.b != x) left.push_back(e);
            Lists rest = stepsOf(n, left, true);
            for (auto e : pairs) for (auto f : pairs) if (block[e] == block[f]) CHECK(rest[e.first == x ? e.second : e.first][f.first == x ? f.second : f.first] != INF);
        }
        // A graph has as many blocks as the tree of blocks and cut nodes needs.
        int extra = 0;
        for (int u = 0; u < n; u++) if (!graph[u].empty()) extra += parts(n, arcs, u) - whole;
        int alone = 0;
        for (int u = 0; u < n; u++) alone += graph[u].empty();
        CHECK((int)found.components.size() == whole - alone + extra);

        int odd = 0;
        for (int u = 0; u < n; u++) odd += graph[u].size() % 2;
        std::vector<int> walk = euler::eulerWalk(n, pairs);
        CHECK(walk.empty() == (m == 0 || odd > 2 || whole - alone > 1));
        if (!walk.empty()) {
            walks++;
            std::multiset<std::pair<int, int>> used;
            for (size_t i = 1; i < walk.size(); i++) used.insert({std::min(walk[i - 1], walk[i]), std::max(walk[i - 1], walk[i])});
            CHECK(used == std::multiset<std::pair<int, int>>(pairs.begin(), pairs.end()));
        }

        Lists far;
        shortest(n, arcs, true, far);
        std::vector<int> distance, previous;
        arrays::dijkstra(roads<arrays::Edge>(n, arcs, true), 0, distance, previous);
        CHECK(distance == far[0]);
        heaps::dijkstra(roads<heaps::Edge>(n, arcs, true), 0, distance, previous);
        CHECK(distance == far[0]);

        int best = INF;
        for (int k = 0; m <= 10 && k < (1 << m); k++) {
            Arcs kept;
            int total = 0;
            for (int i = 0; i < m; i++) if (k >> i & 1) { kept.push_back(arcs[i]); total += arcs[i].w; }
            if ((int)kept.size() == n - whole && total < best && parts(n, kept) == whole) best = total;
        }
        auto tree = [&](const auto& kept) {
            int total = 0;
            Arcs back;
            for (const auto& e : kept) { total += e.length; back.push_back({e.from, e.to, e.length}); }
            CHECK((int)kept.size() == n - whole && parts(n, back) == whole);
            if (best == INF) best = total;
            CHECK(total == best);
        };
        tree(kruskal::kruskal(n, as<kruskal::Edge>(arcs)));
        tree(boruvka::boruvka(n, as<boruvka::Edge>(arcs)));
        if (whole == 1) {
            std::vector<std::vector<prim::Edge>> from(n);
            for (auto [a, b, w] : arcs) { from[a].push_back({a, b, w}); from[b].push_back({b, a, w}); }
            tree(prim::prim(from, 0));
        }
    }
    CHECK(walks > 100);
}

void oneWay() {
    int bad = 0;
    for (int t = 0; t < 1500; t++) {
        int n = pick(1, 6);
        Arcs arcs = randomArcs(n, t % 3 ? 25 : 45, t % 2 ? -6 : 0, 9, true);
        Lists graph = lists(n, arcs, false), steps = stepsOf(n, arcs, false);
        Lists cells(n, std::vector<int>(n, 0)), want = cells;
        std::vector<warshall2::Row> bits(n);
        bool cyclic = false;
        for (int u = 0; u < n; u++) for (int x : graph[u]) {
            cells[u][x] = 1;
            bits[u][x] = true;
            for (int v = 0; v < n; v++) if (steps[x][v] != INF) want[u][v] = 1;
        }
        for (int u = 0; u < n; u++) cyclic = cyclic || want[u][u];
        CHECK(warshall1::pathMatrix(cells) == want);
        warshall2::pathMatrix(bits);
        for (int u = 0; u < n; u++) for (int v = 0; v < n; v++) CHECK(bits[u][v] == (want[u][v] == 1));
        CHECK(cycles::hasDirectedCycle(graph) == cyclic);
        for (const auto& order : {topo1::topologicalSort(graph), topo2::topologicalSort(graph)}) {
            CHECK((int)order.size() == (cyclic ? 0 : n));
            for (auto [a, b, w] : arcs) CHECK(cyclic || std::find(order.begin(), order.end(), a) < std::find(order.begin(), order.end(), b));
        }
        for (const auto& number : {kosaraju::strongComponents(graph), tarjan::Tarjan(graph).number}) {
            for (int u = 0; u < n; u++) for (int v = 0; v < n; v++) CHECK((number[u] == number[v]) == (steps[u][v] != INF && steps[v][u] != INF));
        }
        Lists far, table;
        bool fine = shortest(n, arcs, false, far);
        if (!cyclic) CHECK(dag::shortestPaths(roads<dag::Edge>(n, arcs, false), 0) == far[0]);
        CHECK(floyd::floydWarshall(n, as<floyd::Edge>(arcs), table) == fine);
        if (fine) CHECK(table == far);
        CHECK(johnson::johnson(n, as<johnson::Edge>(arcs), table) == fine);
        if (fine) CHECK(table == far);
        // Only a cycle that the start can reach matters to Bellman-Ford.
        Arcs near;
        for (Arc e : arcs) if (steps[0][e.a] != INF) near.push_back(e);
        bool here = shortest(n, near, false, far);
        std::vector<int> distance;
        CHECK(bellman1::bellmanFord(n, as<bellman1::Edge>(arcs), 0, distance) == here);
        if (here) CHECK(distance == far[0]);
        CHECK(bellman2::bellmanFord(n, as<bellman2::Edge>(arcs), 0, distance) == here);
        if (here) CHECK(distance == far[0]);
        bad += !fine;

        // The same graph as pipes.
        for (Arc& e : arcs) e.w = pick(1, 12);
        if (n == 1) continue;
        int cut = INF;
        for (int k = 0; k < (1 << n); k++) {
            if (!(k & 1) || k >> (n - 1) & 1) continue;
            int total = 0;
            for (auto [a, b, w] : arcs) if ((k >> a & 1) && !(k >> b & 1)) total += w;
            cut = std::min(cut, total);
        }
        CHECK(flow1::maxFlow(n, as<flow1::Edge>(arcs), 0, n - 1) == cut);
        CHECK(flow2::maxFlow(n, as<flow2::Edge>(arcs), 0, n - 1) == cut);
        flow3::Dinic network(n);
        for (auto [a, b, w] : arcs) network.addEdge(a, b, w);
        CHECK(network.maxFlow(0, n - 1) == cut);
    }
    CHECK(bad > 60);
}

void maps() {
    for (int t = 0; t < 600; t++) {
        int n = pick(2, 7);
        std::vector<star::Point> place(n);
        for (auto& p : place) p = {double(pick(0, 9)), double(pick(0, 9))};
        Arcs arcs = randomArcs(n, 50, 0, 3, false);
        for (Arc& e : arcs) e.w += (int)std::ceil(std::hypot(place[e.a].x - place[e.b].x, place[e.a].y - place[e.b].y));
        Lists far;
        shortest(n, arcs, true, far);
        std::vector<int> path = star::aStar(roads<star::Edge>(n, arcs, true), place, 0, n - 1);
        CHECK(path.empty() == (far[0][n - 1] == INF));
        int total = 0;
        for (size_t i = 1; i < path.size(); i++) for (auto [a, b, w] : arcs) if ((a == path[i - 1] && b == path[i]) || (b == path[i - 1] && a == path[i])) total += w;
        if (!path.empty()) CHECK(path[0] == 0 && path.back() == n - 1 && total == far[0][n - 1]);
    }
}

int most(const Lists& fits, size_t a, int used) {
    if (a == fits.size()) return 0;
    int best = most(fits, a + 1, used);
    for (int b : fits[a]) if (!(used >> b & 1)) best = std::max(best, 1 + most(fits, a + 1, used | 1 << b));
    return best;
}
void pairing() {
    for (int t = 0; t < 1500; t++) {
        int left = pick(1, 6), right = pick(1, 6);
        Lists fits(left);
        for (auto& row : fits) for (int b = 0; b < right; b++) if (pick(1, 3) == 1) row.push_back(b);
        int want = most(fits, 0, 0), first = 0, second = 0;
        std::vector<int> partner = match1::maximumMatching(fits, right);
        std::set<int> once;
        for (int b = 0; b < right; b++) if (partner[b] != -1) {
            first++;
            CHECK(once.insert(partner[b]).second && std::count(fits[partner[b]].begin(), fits[partner[b]].end(), b));
        }
        match2::HopcroftKarp matching(fits, right);
        for (int a = 0; a < left; a++) if (matching.rightOf[a] != -1) {
            second++;
            CHECK(matching.leftOf[matching.rightOf[a]] == a && std::count(fits[a].begin(), fits[a].end(), matching.rightOf[a]));
        }
        CHECK(first == want && second == want);
    }
    for (int t = 0; t < 600; t++) {
        int n = pick(1, 6);
        Lists cost(n, std::vector<int>(n));
        for (auto& row : cost) for (int& c : row) c = pick(0, t % 2 ? 4 : 50);
        std::vector<int> order(n);
        for (int i = 0; i < n; i++) order[i] = i;
        const std::vector<int> all = order;
        auto price = [&](const std::vector<int>& o) { int sum = 0; for (int r = 0; r < n; r++) sum += cost[r][o[r]]; return sum; };
        int best = INF;
        do best = std::min(best, price(order)); while (std::next_permutation(order.begin(), order.end()));
        for (auto chosen : {hungary1::hungarian(cost), hungary2::hungarian(cost)}) {
            CHECK(price(chosen) == best);
            std::sort(chosen.begin(), chosen.end());
            CHECK(chosen == all);
        }
    }
}

int main() {
    bothWays();
    oneWay();
    maps();
    pairing();
    std::cout << "graphs ok\n";
}
