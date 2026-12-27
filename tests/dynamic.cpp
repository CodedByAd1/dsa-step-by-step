// Runs the C++ programs for dynamic programming on random inputs, and checks them against trying everything.
#include <algorithm>
#include <climits>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <utility>
#include <vector>

#define main demo
namespace fib1 {
#include "../src/topics/fibonacci-recursion-memoization-and-table/readable.cpp"
}
namespace fib2 {
#include "../src/topics/fibonacci-recursion-memoization-and-table/optimized.cpp"
}
namespace bag1 {
#include "../src/topics/0-1-knapsack/readable.cpp"
}
namespace bag2 {
#include "../src/topics/0-1-knapsack/optimized.cpp"
}
namespace chain {
#include "../src/topics/matrix-chain-multiplication/readable.cpp"
}
namespace tree1 {
#include "../src/topics/optimal-binary-search-tree/readable.cpp"
}
namespace tree2 {
#include "../src/topics/optimal-binary-search-tree/optimized.cpp"
}
namespace trip {
#include "../src/topics/travelling-salesman-held-karp/readable.cpp"
}
namespace stage {
#include "../src/topics/multistage-graph/readable.cpp"
}
namespace coin {
#include "../src/topics/coin-change/readable.cpp"
}
namespace edit1 {
#include "../src/topics/edit-distance/readable.cpp"
}
namespace edit2 {
#include "../src/topics/edit-distance/optimized.cpp"
}
namespace rise1 {
#include "../src/topics/longest-increasing-subsequence/readable.cpp"
}
namespace rise2 {
#include "../src/topics/longest-increasing-subsequence/optimized.cpp"
}
namespace rod {
#include "../src/topics/rod-cutting/readable.cpp"
}
#undef main

#define CHECK(...) do { if (!(__VA_ARGS__)) { std::cerr << "line " << __LINE__ << ": " #__VA_ARGS__ "\n"; std::exit(1); } } while (0)

std::mt19937 rng(17);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }
std::vector<int> numbers(int n, int low, int high) {
    std::vector<int> a(n);
    for (int& v : a) v = pick(low, high);
    return a;
}

void fibonacci() {
    unsigned long long a = 0, b = 1;
    for (int n = 0; n <= 90; n++) {
        std::vector<long long> memory(n + 1, -1);
        CHECK(fib1::fibMemory(n, memory) == (long long)a);
        CHECK(fib1::fibTable(n) == (long long)a);
        CHECK(fib2::fib(n) == a);
        CHECK(n > 18 || fib1::fibRecursive(n) == (long long)a);
        b = a + b;
        a = b - a;
    }
}

void knapsack() {
    for (int t = 0; t < 400; t++) {
        std::vector<bag1::Item> items(pick(0, 7));
        std::vector<bag2::Item> same;
        for (auto& item : items) {
            item = {pick(1, 9), pick(0, 30)};
            same.push_back({item.weight, item.value});
        }
        int size = pick(0, 20), best = 0;
        for (int mask = 0; mask < 1 << items.size(); mask++) {
            int w = 0, v = 0;
            for (size_t i = 0; i < items.size(); i++) if (mask >> i & 1) w += items[i].weight, v += items[i].value;
            if (w <= size) best = std::max(best, v);
        }
        auto bag = bag1::knapsack(items, size);
        int w = 0, v = 0;
        for (int i : bag.chosen) w += items[i].weight, v += items[i].value;
        CHECK(bag.value == best && v == best && w <= size);
        CHECK(bag2::bestValue(same, size) == best);
    }
}

void matrices() {
    for (int t = 0; t < 300; t++) {
        auto s = numbers(pick(2, 7), 1, 30);
        std::function<long long(int, int)> least = [&](int i, int j) {
            long long best = i == j ? 0 : LLONG_MAX;
            for (int k = i; k < j; k++) best = std::min(best, least(i, k) + least(k + 1, j) + 1LL * s[i] * s[k + 1] * s[j + 1]);
            return best;
        };
        auto plan = chain::matrixChain(s);
        CHECK(plan.cost == least(0, (int)s.size() - 2));
        std::vector<std::pair<int, int>> stack;
        long long work = 0;
        for (char c : plan.order) {
            if (c == ')') {
                auto right = stack.back(); stack.pop_back();
                auto left = stack.back(); stack.pop_back();
                CHECK(left.second == right.first);
                work += 1LL * left.first * left.second * right.second;
                stack.push_back({left.first, right.second});
            } else if (c != '(') stack.push_back({s[c - 'A'], s[c - 'A' + 1]});
        }
        CHECK(work == plan.cost && stack.size() == 1);
    }
}

void searchTrees() {
    for (int t = 0; t < 300; t++) {
        int n = pick(0, 7);
        auto hits = numbers(n, 0, t % 3 ? 50 : 3);
        std::vector<int> gaps = t % 2 ? numbers(n + 1, 0, 20) : std::vector<int>(n + 1, 0);
        std::function<long long(int, int, int)> looks = [&](int i, int j, int depth) {
            if (i == j) return 1LL * gaps[i] * depth;
            long long best = LLONG_MAX;
            for (int r = i; r < j; r++) best = std::min(best, 1LL * hits[r] * (depth + 1) + looks(i, r, depth + 1) + looks(r + 1, j, depth + 1));
            return best;
        };
        auto plan = tree1::optimalTree(hits, t % 2 ? gaps : std::vector<int>{});
        std::function<long long(int, int, int)> walk = [&](int i, int j, int depth) {
            if (i == j) return 1LL * gaps[i] * depth;
            int r = plan.root[i][j];
            CHECK(i <= r && r < j);
            return 1LL * hits[r] * (depth + 1) + walk(i, r, depth + 1) + walk(r + 1, j, depth + 1);
        };
        CHECK(plan.looks == looks(0, n, 0) && walk(0, n, 0) == plan.looks);
        CHECK(tree2::fewestLooks(hits, gaps) == plan.looks);
    }
    for (int t = 0; t < 20; t++) {
        auto hits = numbers(60, 0, 50), gaps = numbers(61, 0, 50);
        CHECK(tree1::optimalTree(hits, gaps).looks == tree2::fewestLooks(hits, gaps));
    }
}

void salesman() {
    for (int t = 0; t < 300; t++) {
        int n = pick(1, 7);
        std::vector<std::vector<int>> way(n, std::vector<int>(n, 0));
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) if (i != j) way[i][j] = pick(0, 6) ? pick(1, 40) : trip::INF;
        auto length = [&](const std::vector<int>& order) {
            long long sum = 0;
            for (size_t i = 1; i < order.size(); i++) sum += way[order[i - 1]][order[i]];
            return std::min<long long>(sum, trip::INF);
        };
        std::vector<int> middle(n - 1);
        std::iota(middle.begin(), middle.end(), 1);
        long long best = trip::INF;
        do {
            std::vector<int> order = {0};
            order.insert(order.end(), middle.begin(), middle.end());
            order.push_back(0);
            best = std::min(best, length(order));
        } while (std::next_permutation(middle.begin(), middle.end()));
        auto found = trip::shortestTrip(way);
        CHECK(found.length == best);
        if (best == trip::INF) { CHECK(found.towns.empty()); continue; }
        CHECK(length(found.towns) == best && (int)found.towns.size() == n + 1);
        CHECK(found.towns.front() == 0 && found.towns.back() == 0);
        std::sort(found.towns.begin(), found.towns.end());
        for (int i = 0; i < n; i++) CHECK(found.towns[i + 1] == i);
    }
}

void multistage() {
    for (int t = 0; t < 300; t++) {
        std::vector<int> width = {1};
        for (int k = pick(0, 4); k > 0; k--) width.push_back(pick(1, 3));
        width.push_back(1);
        std::vector<std::vector<stage::Edge>> graph;
        int from = 0;
        for (size_t s = 0; s < width.size(); s++) {
            int next = from + width[s];
            for (int i = 0; i < width[s]; i++) {
                graph.emplace_back();
                if (s + 1 < width.size()) for (int j = 0; j < width[s + 1]; j++) if (pick(0, 9) < 7) graph.back().push_back({next + j, pick(1, 20)});
            }
            from = next;
        }
        int last = (int)graph.size() - 1;
        std::function<long long(int)> cheapest = [&](int u) {
            long long best = u == last ? 0 : INT_MAX;
            for (auto& e : graph[u]) best = std::min(best, e.cost + cheapest(e.to));
            return best;
        };
        auto way = stage::cheapestWay(graph);
        CHECK(way.cost == cheapest(0));
        if (way.cost == stage::INF) { CHECK(way.nodes.empty()); continue; }
        int sum = 0;
        for (size_t i = 1; i < way.nodes.size(); i++) for (auto& e : graph[way.nodes[i - 1]]) if (e.to == way.nodes[i]) sum += e.cost;
        CHECK(sum == way.cost && way.nodes.front() == 0 && way.nodes.back() == last);
    }
}

void coins() {
    for (int t = 0; t < 400; t++) {
        auto have = numbers(pick(1, 4), 1, 12);
        int amount = pick(0, 30);
        std::function<int(int, size_t)> fewest = [&](int left, size_t k) {
            if (left == 0) return 0;
            if (k == have.size()) return 1000;
            int best = 1000;
            for (int c = 0; c * have[k] <= left; c++) best = std::min(best, c + fewest(left - c * have[k], k + 1));
            return best;
        };
        int best = fewest(amount, 0);
        auto paid = coin::coinChange(have, amount);
        CHECK(paid.possible == (best < 1000));
        if (!paid.possible) continue;
        CHECK((int)paid.coins.size() == best && std::accumulate(paid.coins.begin(), paid.coins.end(), 0) == amount);
        for (int c : paid.coins) CHECK(std::count(have.begin(), have.end(), c) > 0);
    }
}

void edits() {
    for (int t = 0; t < 400; t++) {
        std::string x, y;
        for (int k = pick(0, 6); k > 0; k--) x += char('A' + pick(0, 2));
        for (int k = pick(0, 6); k > 0; k--) y += char('A' + pick(0, 2));
        std::function<int(size_t, size_t)> far = [&](size_t i, size_t j) {
            if (!i || !j) return int(i + j);
            return std::min({far(i - 1, j) + 1, far(i, j - 1) + 1, far(i - 1, j - 1) + (x[i - 1] != y[j - 1])});
        };
        auto e = edit1::editDistance(x, y);
        CHECK(e.distance == far(x.size(), y.size()) && (int)e.changes.size() == e.distance);
        CHECK(edit2::editDistance(x, y) == e.distance);
    }
}

void rising() {
    for (int t = 0; t < 400; t++) {
        auto a = numbers(pick(0, 10), -5, 15);
        size_t best = 0;
        for (int mask = 0; mask < 1 << a.size(); mask++) {
            std::vector<int> run;
            bool ok = true;
            for (size_t i = 0; i < a.size() && ok; i++) if (mask >> i & 1) {
                ok = run.empty() || run.back() < a[i];
                run.push_back(a[i]);
            }
            if (ok) best = std::max(best, run.size());
        }
        for (auto& run : {rise1::longestIncreasing(a), rise2::longestIncreasing(a)}) {
            CHECK(run.size() == best);
            size_t k = 0;
            for (int v : a) if (k < run.size() && run[k] == v) k++;
            CHECK(k == run.size());
            for (size_t i = 1; i < run.size(); i++) CHECK(run[i - 1] < run[i]);
        }
    }
}

void rods() {
    for (int t = 0; t < 400; t++) {
        auto prices = numbers(pick(0, 10), 1, 30);
        int n = (int)prices.size();
        std::function<int(int)> most = [&](int left) {
            int best = 0;
            for (int i = 1; i <= left; i++) best = std::max(best, prices[i - 1] + most(left - i));
            return best;
        };
        auto cuts = rod::cutRod(prices);
        int money = 0, length = 0;
        for (int p : cuts.pieces) money += prices[p - 1], length += p;
        CHECK(cuts.money == most(n) && money == cuts.money && length == n);
    }
}

int main() {
    fibonacci();
    knapsack();
    matrices();
    searchTrees();
    salesman();
    multistage();
    coins();
    edits();
    rising();
    rods();
    std::cout << "dynamic ok\n";
}
