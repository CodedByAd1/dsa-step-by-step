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
#include <memory>
#include <queue>
#include <random>
#include <set>
#include <sstream>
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
namespace bubble1 {
#include "../src/topics/bubble-sort/readable.cpp"
}
namespace bubble2 {
#include "../src/topics/bubble-sort/optimized.cpp"
}
namespace cocktail1 {
#include "../src/topics/cocktail-sort/readable.cpp"
}
namespace cocktail2 {
#include "../src/topics/cocktail-sort/optimized.cpp"
}
namespace selection1 {
#include "../src/topics/selection-sort/readable.cpp"
}
namespace selection2 {
#include "../src/topics/selection-sort/optimized.cpp"
}
namespace insertion1 {
#include "../src/topics/insertion-sort/readable.cpp"
}
namespace insertion2 {
#include "../src/topics/insertion-sort/optimized.cpp"
}
namespace shell1 {
#include "../src/topics/shell-sort/readable.cpp"
}
namespace shell2 {
#include "../src/topics/shell-sort/optimized.cpp"
}
namespace hoare1 {
#include "../src/topics/quick-sort-hoare-partition/readable.cpp"
}
namespace hoare2 {
#include "../src/topics/quick-sort-hoare-partition/optimized.cpp"
}
namespace randomized1 {
#include "../src/topics/randomized-quick-sort/readable.cpp"
}
namespace randomized2 {
#include "../src/topics/randomized-quick-sort/optimized.cpp"
}
namespace three1 {
#include "../src/topics/three-way-quick-sort/readable.cpp"
}
namespace three2 {
#include "../src/topics/three-way-quick-sort/optimized.cpp"
}
namespace heap1 {
#include "../src/topics/heap-sort/readable.cpp"
}
namespace heap2 {
#include "../src/topics/heap-sort/optimized.cpp"
}
namespace counting1 {
#include "../src/topics/counting-sort/readable.cpp"
}
namespace counting2 {
#include "../src/topics/counting-sort/optimized.cpp"
}
namespace radix1 {
#include "../src/topics/radix-sort/readable.cpp"
}
namespace radix2 {
#include "../src/topics/radix-sort/optimized.cpp"
}
namespace bucket1 {
#include "../src/topics/bucket-sort/readable.cpp"
}
namespace tree1 {
#include "../src/topics/tree-sort/readable.cpp"
}
namespace timsort1 {
#include "../src/topics/timsort/readable.cpp"
}
namespace introsort1 {
#include "../src/topics/introsort/readable.cpp"
}
namespace introsort2 {
#include "../src/topics/introsort/optimized.cpp"
}
namespace external1 {
#include "../src/topics/external-merge-sort/readable.cpp"
}
namespace external2 {
#include "../src/topics/external-merge-sort/optimized.cpp"
}
#undef main

#define CHECK(x) do { if (!(x)) { std::cerr << "failed at line " << __LINE__ << ": " #x "\n"; std::exit(1); } } while (0)
std::mt19937 rng(7);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }

using List = std::vector<int>;
const std::vector<std::pair<std::string, std::function<void(List&)>>> sorts = {
    {"bubble-sort readable", [](List& b) { bubble1::bubbleSort(b); }},
    {"bubble-sort optimized", [](List& b) { bubble2::bubbleSort(b); }},
    {"cocktail-sort readable", [](List& b) { cocktail1::cocktailSort(b); }},
    {"cocktail-sort optimized", [](List& b) { cocktail2::cocktailSort(b); }},
    {"selection-sort readable", [](List& b) { selection1::selectionSort(b); }},
    {"selection-sort optimized", [](List& b) { selection2::selectionSort(b); }},
    {"insertion-sort readable", [](List& b) { insertion1::insertionSort(b); }},
    {"insertion-sort optimized", [](List& b) { insertion2::insertionSort(b); }},
    {"shell-sort readable", [](List& b) { shell1::shellSort(b); }},
    {"shell-sort optimized", [](List& b) { shell2::shellSort(b); }},
    {"quick-sort-hoare-partition readable", [](List& b) { hoare1::quickSort(b, 0, (int)b.size() - 1); }},
    {"quick-sort-hoare-partition optimized", [](List& b) { hoare2::quickSort(b, 0, (int)b.size() - 1); }},
    {"randomized-quick-sort readable", [](List& b) { randomized1::quickSort(b, 0, (int)b.size() - 1); }},
    {"randomized-quick-sort optimized", [](List& b) { randomized2::quickSort(b, 0, (int)b.size() - 1); }},
    {"three-way-quick-sort readable", [](List& b) { three1::quickSort(b, 0, (int)b.size() - 1); }},
    {"three-way-quick-sort optimized", [](List& b) { three2::quickSort(b, 0, (int)b.size() - 1); }},
    {"heap-sort readable", [](List& b) { heap1::heapSort(b); }},
    {"heap-sort optimized", [](List& b) { heap2::heapSort(b); }},
    {"counting-sort readable", [](List& b) { b = counting1::countingSort(b); }},
    {"counting-sort optimized", [](List& b) { counting2::countingSort(b); }},
    {"radix-sort readable", [](List& b) { radix1::radixSort(b); }},
    {"radix-sort optimized", [](List& b) { radix2::radixSort(b); }},
    {"bucket-sort readable", [](List& b) { bucket1::bucketSort(b); }},
    {"tree-sort readable", [](List& b) { tree1::treeSort(b); }},
    {"timsort readable", [](List& b) { timsort1::timSort(b); }},
    {"introsort readable", [](List& b) { introsort1::introSort(b); }},
    {"introsort optimized", [](List& b) { introsort2::introSort(b); }},
};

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
    for (int t = 0; t < 2000; t++) {
        // Mostly short lists, and now and then a long one, some of them made of sorted parts.
        List a(t % 50 ? pick(0, 90) : pick(500, 3000));
        for (int& v : a) v = t % 3 ? pick(-50, 5000) : pick(0, 2);
        if (t % 7 == 0) std::sort(a.begin(), a.end());
        if (t % 11 == 0) std::sort(a.rbegin(), a.rend());
        if (t % 5 == 0) for (size_t from = 0; from < a.size();) {
            size_t to = std::min(a.size(), from + pick(1, 200));
            std::sort(a.begin() + from, a.begin() + to);
            from = to;
        }
        for (auto& [name, sort] : sorts) {
            List b = a;
            if (name.rfind("radix", 0) == 0) for (int& v : b) v = std::abs(v);
            List want = b;
            std::sort(want.begin(), want.end());
            sort(b);
            if (b != want) std::cerr << name << " gave a wrong answer\n";
            CHECK(b == want);
        }
        if (t % 4 == 0) for (size_t memory : {3, 4, 10}) {
            std::stringstream in1, in2, out1, out2;
            for (int v : a) { in1 << v << ' '; in2 << v << ' '; }
            external1::externalSort(in1, out1, memory);
            external2::externalSort(in2, out2, memory);
            List want = a, got;
            std::sort(want.begin(), want.end());
            for (int v; out1 >> v;) got.push_back(v);
            CHECK(got == want && out1.str() == out2.str());
        }
    }
    {
        List big = {2147483647, 0, 2147483647, 1000000000, 7};
        List b = big, c = big;
        radix1::radixSort(b);
        radix2::radixSort(c);
        std::sort(big.begin(), big.end());
        CHECK(b == big && c == big);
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
