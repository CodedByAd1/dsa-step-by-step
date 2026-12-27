// Compares the C++ programs about NP problems and approximation with trying everything.
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <numeric>
#include <random>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

#define main demo
namespace pnp {
#include "../src/topics/p-np-np-hard-and-np-complete/readable.cpp"
}
namespace sat1 {
#include "../src/topics/satisfiability-sat-and-3-sat/readable.cpp"
}
namespace sat2 {
#include "../src/topics/satisfiability-sat-and-3-sat/optimized.cpp"
}
namespace clique {
#include "../src/topics/reduction-3-sat-to-clique/readable.cpp"
}
namespace swapped {
#include "../src/topics/reduction-clique-to-vertex-cover/readable.cpp"
}
namespace salesman {
#include "../src/topics/reduction-hamiltonian-cycle-to-travelling-salesman/readable.cpp"
}
namespace cover {
#include "../src/topics/vertex-cover-2-approximation/readable.cpp"
}
namespace tree {
#include "../src/topics/travelling-salesman-mst-2-approximation/readable.cpp"
}
namespace chris {
#include "../src/topics/travelling-salesman-christofides/readable.cpp"
}
namespace sets1 {
#include "../src/topics/set-cover-greedy-approximation/readable.cpp"
}
namespace sets2 {
#include "../src/topics/set-cover-greedy-approximation/optimized.cpp"
}
namespace bins1 {
#include "../src/topics/bin-packing-first-fit/readable.cpp"
}
namespace bins2 {
#include "../src/topics/bin-packing-first-fit/optimized.cpp"
}
#undef main

std::mt19937 rnd(8);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }
#define CHECK(ok) \
    if (!(ok)) { \
        std::cout << "wrong in line " << __LINE__ << '\n'; \
        std::exit(1); \
    }

// Bit v of `yes` says whether variable v is true.
bool holds(int yes, const std::vector<std::vector<int>>& clauses) {
    for (auto& c : clauses) {
        bool one = false;
        for (int l : c) one |= (l > 0) == (yes >> std::abs(l) & 1);
        if (!one) return false;
    }
    return true;
}
int asBits(const std::vector<int>& literals) {
    int yes = 0;
    for (int l : literals) {
        CHECK(!std::count(literals.begin(), literals.end(), -l));
        if (l > 0) yes |= 1 << l;
    }
    return yes;
}

int main() {
    for (int t = 0; t < 400; t++) {
        std::vector<int> numbers(pick(0, 8));
        for (int& v : numbers) v = pick(1, 20);
        int target = pick(0, 60);
        bool can = false;
        for (int g = 0; g < 1 << numbers.size(); g++) {
            int sum = 0;
            for (size_t i = 0; i < numbers.size(); i++) if (g >> i & 1) sum += numbers[i];
            can |= sum == target;
        }
        long long found = pnp::solve(numbers, target);
        CHECK((found >= 0) == can && (!can || pnp::check(numbers, target, found)));

        int vars = pick(1, 5);
        std::vector<std::vector<int>> clauses(pick(1, 9));
        for (auto& c : clauses) {
            std::vector<int> v(vars);
            std::iota(v.begin(), v.end(), 1);
            std::shuffle(v.begin(), v.end(), rnd);
            v.resize(pick(1, std::min(3, vars)));
            for (int x : v) c.push_back(pick(0, 1) ? x : -x);
        }
        bool possible = false;
        for (int yes = 0; yes < 2 << vars; yes += 2) possible |= holds(yes, clauses);
        std::vector<sat1::Value> values(vars + 1, sat1::OPEN);
        CHECK(sat1::solve(clauses, values) == possible);
        if (possible) {
            int yes = 0;
            for (int v = 1; v <= vars; v++) if (values[v] == sat1::YES) yes |= 1 << v;
            CHECK(holds(yes, clauses));
        }
        std::vector<int> chosen;
        CHECK(sat2::solve(clauses, chosen) == possible);
        if (possible) CHECK(holds(asBits(chosen), clauses));
        if (clauses.size() < 7) {
            chosen = clique::solve(clauses);
            CHECK(!chosen.empty() == possible);
            if (possible) CHECK(chosen.size() == clauses.size() && holds(asBits(chosen), clauses));
        }

        int n = pick(3, 6);
        std::vector<std::vector<bool>> joined(n, std::vector<bool>(n));
        std::vector<std::pair<int, int>> edges;
        for (int a = 0; a < n; a++) for (int b = a + 1; b < n; b++) if (pick(0, 9) < 6) {
            joined[a][b] = joined[b][a] = true;
            edges.push_back({a, b});
        }
        int largest = 0, least = n;
        for (int g = 0; g < 1 << n; g++) {
            bool all = true, covers = true;
            for (int a = 0; a < n; a++) for (int b = a + 1; b < n; b++) {
                if ((g >> a & 1) && (g >> b & 1) && !joined[a][b]) all = false;
                if (joined[a][b] && !(g >> a & 1) && !(g >> b & 1)) covers = false;
            }
            int size = __builtin_popcount(g);
            if (all) largest = std::max(largest, size);
            if (covers) least = std::min(least, size);
        }
        auto group = swapped::largestClique(joined);
        CHECK((int)group.size() == largest);
        for (int a : group) for (int b : group) CHECK(a == b || joined[a][b]);
        auto mine = cover::vertexCover(n, edges);
        CHECK((int)mine.size() <= 2 * least);
        for (auto [a, b] : edges) CHECK(std::count(mine.begin(), mine.end(), a) + std::count(mine.begin(), mine.end(), b) > 0);
        auto around = [&](const std::vector<int>& tour) {
            for (int i = 0; i < n; i++) if (!joined[tour[i]][tour[(i + 1) % n]]) return false;
            return true;
        };
        std::vector<int> order(n);
        std::iota(order.begin(), order.end(), 0);
        bool cycle = false;
        do cycle |= around(order); while (std::next_permutation(order.begin() + 1, order.end()));
        auto tour = salesman::hamiltonianCycle(n, edges);
        CHECK(!tour.empty() == cycle && (!cycle || around(tour)));

        std::vector<std::set<int>> sets(pick(1, 7));
        std::set<int> all, got;
        for (auto& s : sets) for (int k = pick(1, 5); k > 0; k--) {
            int v = pick(0, 8);
            s.insert(v);
            all.insert(v);
        }
        chosen = sets1::setCover(sets);
        CHECK(chosen == sets2::setCover(sets));
        for (int i : chosen) got.insert(sets[i].begin(), sets[i].end());
        CHECK(got == all);

        int capacity = pick(1, 20);
        std::vector<int> sizes(pick(0, 20)), packed;
        for (int& v : sizes) v = pick(1, capacity);
        for (auto& b : bins1::firstFit(sizes, capacity)) {
            CHECK(std::accumulate(b.begin(), b.end(), 0) <= capacity);
            packed.insert(packed.end(), b.begin(), b.end());
        }
        auto down = sizes;
        std::sort(down.rbegin(), down.rend());
        CHECK(bins2::firstFitDecreasing(sizes, capacity) == bins1::firstFit(down, capacity));
        std::sort(packed.rbegin(), packed.rend());
        CHECK(packed == down);
    }
    for (int t = 0; t < 200; t++) {
        int n = pick(1, 8);
        std::vector<tree::Point> points(n);
        std::vector<chris::Point> same;
        for (auto& p : points) {
            p = {(double)pick(0, 100), (double)pick(0, 60)};
            same.push_back({p.x, p.y});
        }
        std::vector<int> order(n);
        std::iota(order.begin(), order.end(), 0);
        double best = 1e9;
        do best = std::min(best, tree::tourLength(points, order)); while (std::next_permutation(order.begin() + 1, order.end()));
        auto check = [&](std::vector<int> tour, double limit) {
            double length = tree::tourLength(points, tour);
            CHECK(length >= best - 1e-9 && length <= limit * best + 1e-9);
            std::sort(tour.begin(), tour.end());
            for (int i = 0; i < n; i++) CHECK((int)tour.size() == n && tour[i] == i);
        };
        check(tree::shortTour(points), 2);
        check(chris::christofides(same), 1.5);
    }
    std::cout << "np ok\n";
}
