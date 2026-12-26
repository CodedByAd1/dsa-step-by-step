// Runs the C++ programs shown on the site against separate, simpler methods.
// The headers come first, so that including a program inside a namespace adds only its own code.
#include <algorithm>
#include <array>
#include <climits>
#include <cmath>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <limits>
#include <map>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>
#define main demo
namespace quick1 {
#include "../src/topics/quick-sort-lomuto-partition/readable.cpp"
}
namespace quick2 {
#include "../src/topics/quick-sort-lomuto-partition/optimized.cpp"
}
namespace merge1 {
#include "../src/topics/merge-sort/readable.cpp"
}
namespace merge2 {
#include "../src/topics/merge-sort/optimized.cpp"
}
namespace avl {
#include "../src/topics/avl-tree/readable.cpp"
}
namespace dij {
#include "../src/topics/dijkstra-heap-version/readable.cpp"
}
namespace lcs1 {
#include "../src/topics/longest-common-subsequence/readable.cpp"
}
namespace lcs2 {
#include "../src/topics/longest-common-subsequence/optimized.cpp"
}
namespace kd1 {
#include "../src/topics/k-d-tree/readable.cpp"
}
namespace kd2 {
#include "../src/topics/k-d-tree/optimized.cpp"
}
#undef main

#define CHECK(x) do { if (!(x)) { std::cerr << "failed at line " << __LINE__ << ": " #x "\n"; std::exit(1); } } while (0)
std::mt19937 rng(7);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }

int checkTree(avl::Node* n, long low, long high) {
    if (!n) return 0;
    CHECK(low < n->key && n->key < high);
    int l = checkTree(n->left, low, n->key), r = checkTree(n->right, n->key, high);
    CHECK(std::abs(l - r) < 2 && n->height == 1 + std::max(l, r));
    return n->height;
}
bool inside(const std::string& s, const std::string& w) {
    size_t k = 0;
    for (char c : w) if (k < s.size() && c == s[k]) k++;
    return k == s.size();
}

int main() {
    for (int t = 0; t < 2000; t++) {
        std::vector<int> a(pick(0, 90));
        for (int& v : a) v = t % 3 ? pick(-50, 50) : pick(0, 2);
        if (t % 7 == 0) std::sort(a.begin(), a.end());
        auto want = a, q1 = a, q2 = a, m1 = a, m2 = a;
        std::sort(want.begin(), want.end());
        quick1::quickSort(q1, 0, (int)a.size() - 1);
        quick2::quickSort(q2, 0, (int)a.size() - 1);
        merge1::mergeSort(m1, 0, (int)a.size() - 1);
        merge2::mergeSort(m2);
        CHECK(q1 == want && q2 == want && m1 == want && m2 == want);
    }
    for (int t = 0; t < 100; t++) {
        avl::Node* root = nullptr;
        std::set<int> keys;
        for (int k = 0; k < 200; k++) {
            int key = pick(1, 60);
            if (pick(0, 9) < 6) { root = avl::insert(root, key); keys.insert(key); }
            else { root = avl::erase(root, key); keys.erase(key); }
            checkTree(root, LONG_MIN, LONG_MAX);
        }
        for (int k = 0; k < 62; k++) CHECK((avl::search(root, k) != nullptr) == (keys.count(k) == 1));
    }
    for (int t = 0; t < 1000; t++) {
        int n = pick(1, 12);
        std::vector<std::vector<dij::Edge>> g(n);
        for (int e = pick(0, 30); e > 0; e--) g[pick(0, n - 1)].push_back({pick(0, n - 1), pick(0, 20)});
        std::vector<long> want(n, LONG_MAX);
        want[0] = 0;
        for (int r = 0; r < n; r++) for (int u = 0; u < n; u++) if (want[u] < LONG_MAX) for (auto e : g[u]) want[e.to] = std::min(want[e.to], want[u] + e.length);
        std::vector<int> d, p;
        dij::dijkstra(g, 0, d, p);
        for (int u = 0; u < n; u++) {
            CHECK(want[u] == LONG_MAX ? d[u] == dij::INF : d[u] == want[u]);
            if (want[u] < LONG_MAX) CHECK(dij::pathTo(p, u).front() == 0 && dij::pathTo(p, u).back() == u);
        }
    }
    for (int t = 0; t < 400; t++) {
        std::string x, y;
        for (int k = pick(0, 9); k > 0; k--) x += "ABC"[pick(0, 2)];
        for (int k = pick(0, 9); k > 0; k--) y += "ABC"[pick(0, 2)];
        size_t best = 0;
        for (int mask = 0; mask < 1 << x.size(); mask++) {
            std::string s;
            for (size_t k = 0; k < x.size(); k++) if (mask >> k & 1) s += x[k];
            if (inside(s, y)) best = std::max(best, s.size());
        }
        std::string got = lcs1::lcs(x, y);
        CHECK(got.size() == best && inside(got, x) && inside(got, y) && lcs2::lcsLength(x, y) == (int)best);
    }
    for (int t = 0; t < 1000; t++) {
        std::vector<kd1::Point> p1;
        std::vector<kd2::Point> p2;
        for (int k = pick(1, 40); k > 0; k--) { double a = pick(0, 12), b = pick(0, 12); p1.push_back({a, b}); p2.push_back({a, b}); }
        double qx = pick(0, 12), qy = pick(0, 12), want = 1e18;
        for (auto& p : p1) want = std::min(want, std::hypot(p[0] - qx, p[1] - qy));
        kd1::Node* best = nullptr;
        kd1::nearest(kd1::build(p1), {qx, qy}, best);
        CHECK(std::abs(std::hypot(best->point[0] - qx, best->point[1] - qy) - want) < 1e-9);
        kd2::build(p2, 0, (int)p2.size());
        int at = -1;
        double sq = 1e18;
        kd2::nearest(p2, 0, (int)p2.size(), 0, {qx, qy}, at, sq);
        CHECK(std::abs(std::sqrt(sq) - want) < 1e-9 && std::abs(std::hypot(p2[at][0] - qx, p2[at][1] - qy) - want) < 1e-9);
    }
    std::cout << "c++ ok\n";
}
