// Runs the C++ programs shown on the site against separate, simpler methods.
// The headers come first, so that including a program inside a namespace adds only its own code.
#include <algorithm>
#include <array>
#include <cctype>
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
#include <stack>
#include <stdexcept>
#include <string>
#include <tuple>
#include <utility>
#include <vector>
#define main demo
namespace singly1 {
#include "../src/topics/singly-linked-list/readable.cpp"
}
namespace singly2 {
#include "../src/topics/singly-linked-list/optimized.cpp"
}
namespace doubly1 {
#include "../src/topics/doubly-linked-list/readable.cpp"
}
namespace doubly2 {
#include "../src/topics/doubly-linked-list/optimized.cpp"
}
namespace circular1 {
#include "../src/topics/circular-linked-list/readable.cpp"
}
namespace circular2 {
#include "../src/topics/circular-doubly-linked-list/readable.cpp"
}
namespace freelist {
#include "../src/topics/overflow-underflow-and-the-free-list/readable.cpp"
}
namespace reversing {
#include "../src/topics/reversing-a-linked-list/readable.cpp"
}
namespace merging {
#include "../src/topics/merging-two-sorted-lists/readable.cpp"
}
namespace cycle1 {
#include "../src/topics/cycle-detection-tortoise-and-hare/readable.cpp"
}
namespace cycle2 {
#include "../src/topics/cycle-detection-tortoise-and-hare/optimized.cpp"
}
namespace poly {
#include "../src/topics/polynomial-addition-with-linked-lists/readable.cpp"
}
namespace stack1 {
#include "../src/topics/stack-using-an-array/readable.cpp"
}
namespace stack2 {
#include "../src/topics/stack-using-a-linked-list/readable.cpp"
}
namespace brackets {
#include "../src/topics/balanced-brackets/readable.cpp"
}
namespace postfix {
#include "../src/topics/infix-to-postfix/readable.cpp"
}
namespace prefix {
#include "../src/topics/infix-to-prefix/readable.cpp"
}
namespace evaluating {
#include "../src/topics/evaluating-a-postfix-expression/readable.cpp"
}
namespace queue1 {
#include "../src/topics/queue-using-an-array/readable.cpp"
}
namespace queue2 {
#include "../src/topics/queue-using-a-linked-list/readable.cpp"
}
namespace queue3 {
#include "../src/topics/circular-queue/readable.cpp"
}
namespace queue4 {
#include "../src/topics/queue-using-two-stacks/readable.cpp"
}
namespace deque1 {
#include "../src/topics/deque/readable.cpp"
}
namespace priority1 {
#include "../src/topics/priority-queue/readable.cpp"
}
namespace priority2 {
#include "../src/topics/priority-queue/optimized.cpp"
}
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

template <class E, class Work> bool raises(Work work) {
    try { work(); } catch (const E&) { return true; }
    return false;
}

// A linked list against a plain vector.
template <class L> void checkList() {
    for (int t = 0; t < 300; t++) {
        L numbers;
        std::vector<int> plain;
        for (int k = 0; k < 60; k++) {
            int key = pick(1, 12), op = pick(0, 7);
            auto at = std::find(plain.begin(), plain.end(), key);
            if (op < 2) { numbers.insertLast(key); plain.push_back(key); }
            else if (op == 2) { numbers.insertFirst(key); plain.insert(plain.begin(), key); }
            else if (op == 3) {
                int place = pick(0, (int)plain.size() + 2);
                bool bad = place > (int)plain.size();
                CHECK(raises<std::out_of_range>([&] { numbers.insertAt(key, place); }) == bad);
                if (!bad) plain.insert(plain.begin() + place, key);
            }
            else if (op == 4) { numbers.deleteFirst(); if (!plain.empty()) plain.erase(plain.begin()); }
            else if (op == 5) { numbers.deleteLast(); if (!plain.empty()) plain.pop_back(); }
            else if (op == 6) { numbers.deleteKey(key); if (at != plain.end()) plain.erase(at); }
            CHECK(numbers.keys() == plain);
            at = std::find(plain.begin(), plain.end(), key);
            CHECK(numbers.search(key) == (at == plain.end() ? -1 : at - plain.begin()));
        }
    }
}

// A stack or a queue against a plain vector. `add` and `take` call the right functions, and `room` is its size.
template <class Q, class Add, class Take> void checkEnds(Q& it, bool stack, size_t room, Add add, Take take) {
    std::vector<int> plain;
    for (int k = 0; k < 600; k++) {
        if (pick(0, 99) < 55) {
            int key = pick(1, 99);
            CHECK(raises<std::overflow_error>([&] { add(it, key); }) == (plain.size() == room));
            if (plain.size() < room) plain.push_back(key);
        } else if (plain.empty()) {
            CHECK(raises<std::underflow_error>([&] { take(it); }) && raises<std::underflow_error>([&] { it.peek(); }));
        } else {
            int want = stack ? plain.back() : plain.front();
            CHECK(it.peek() == want && take(it) == want);
            plain.erase(stack ? plain.end() - 1 : plain.begin());
        }
        CHECK(it.isEmpty() == plain.empty());
    }
}

template <class Q> void checkPriority() {
    for (int t = 0; t < 200; t++) {
        Q it;
        std::set<std::pair<int, int>> plain;
        for (int k = 0; k < 120; k++) {
            if (pick(0, 9) < 6) { int p = pick(1, 5); it.insert(std::to_string(k), p); plain.insert({p, k}); }
            else if (plain.empty()) CHECK(raises<std::underflow_error>([&] { it.remove(); }) && it.isEmpty());
            else { CHECK(it.remove() == std::to_string(plain.begin()->second)); plain.erase(plain.begin()); }
        }
    }
}

std::string expression(int n) {
    if (n == 1) return std::to_string(pick(1, 5));
    int k = pick(1, n - 1);
    std::string text = expression(k) + ' ' + "+-*/"[pick(0, 3)] + ' ' + expression(n - k);
    return pick(0, 9) < 4 ? '(' + text + ')' : text;
}
// Works out an infix expression by cutting it at the last weakest operator, which is slow but simple.
double cut(const std::string& s) {
    for (const char* level : {"+-", "*/"}) {
        int depth = 0;
        for (int i = (int)s.size() - 1; i >= 0; i--) {
            if (s[i] == ')') depth++;
            if (s[i] == '(') depth--;
            if (depth == 0 && s[i] != ' ' && std::string(level).find(s[i]) != std::string::npos) return evaluating::calculate(cut(s.substr(0, i)), s[i], cut(s.substr(i + 1)));
        }
    }
    size_t open = s.find('(');
    return open == std::string::npos ? std::stod(s) : cut(s.substr(open + 1, s.rfind(')') - open - 1));
}
double fromPrefix(std::istringstream& in) {
    std::string c;
    in >> c;
    if (std::isdigit((unsigned char)c[0])) return std::stod(c);
    double a = fromPrefix(in), b = fromPrefix(in);
    return evaluating::calculate(a, c[0], b);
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
    checkList<singly1::SinglyLinkedList>();
    checkList<singly2::SinglyLinkedList>();
    checkList<doubly1::DoublyLinkedList>();
    checkList<doubly2::DoublyLinkedList>();
    checkList<circular1::CircularLinkedList>();
    checkList<circular2::CircularDoublyLinkedList>();
    for (int size : {0, 1, 6}) {
        freelist::ListInMemory cells(size);
        std::vector<int> plain;
        for (int k = 0; k < 2000; k++) {
            int key = pick(1, 9), op = pick(0, 3);
            auto at = std::find(plain.begin(), plain.end(), key);
            if (op < 2) {
                CHECK(raises<std::overflow_error>([&] { cells.insertFirst(key); }) == ((int)plain.size() == size));
                if ((int)plain.size() < size) plain.insert(plain.begin(), key);
            } else if (op == 2 && plain.empty()) CHECK(raises<std::underflow_error>([&] { cells.deleteFirst(); }));
            else if (op == 2) { CHECK(cells.deleteFirst() == plain.front()); plain.erase(plain.begin()); }
            else { CHECK(cells.deleteKey(key) == (at != plain.end())); if (at != plain.end()) plain.erase(at); }
            CHECK(cells.keys() == plain);
        }
    }
    for (int t = 0; t < 1000; t++) {
        std::vector<int> a(pick(0, 9)), b(pick(0, 9)), both;
        for (int& v : a) v = pick(0, 20);
        for (int& v : b) v = pick(0, 20);
        CHECK(reversing::takeKeys(reversing::reverse(reversing::fromKeys(a))) == std::vector<int>(a.rbegin(), a.rend()));
        std::sort(a.begin(), a.end());
        std::sort(b.begin(), b.end());
        std::merge(a.begin(), a.end(), b.begin(), b.end(), std::back_inserter(both));
        CHECK(merging::takeKeys(merging::merge(merging::fromKeys(a), merging::fromKeys(b))) == both);
        std::vector<std::pair<int, int>> p, q, sum;
        for (int e = 9; e >= 0; e--) {
            int x = pick(-2, 2), y = pick(-2, 2);
            if (x) p.push_back({x, e});
            if (y) q.push_back({y, e});
            if (x + y) sum.push_back({x + y, e});
        }
        poly::Term *f = poly::fromPairs(p), *g = poly::fromPairs(q);
        CHECK(poly::takePairs(poly::add(f, g)) == sum && poly::takePairs(f) == p && poly::takePairs(g) == q);
    }
    CHECK(!cycle1::findLoop(nullptr) && !cycle2::findLoop(nullptr));
    for (int n = 1; n < 26; n++) for (int back = -1; back < n; back++) {
        std::string keys = std::string("ABCDEFGHIJKLMNOPQRSTUVWXYZ").substr(0, n);
        auto one = cycle1::makeList(keys, back);
        auto two = cycle2::makeList(keys, back);
        CHECK(cycle1::findLoop(&one[0]) == (back < 0 ? nullptr : &one[back]) && cycle2::findLoop(&two[0]) == (back < 0 ? nullptr : &two[back]));
    }
    for (int t = 0; t < 40; t++) {
        auto push = [](auto& s, int v) { s.push(v); };
        auto pop = [](auto& s) { return s.pop(); };
        auto join = [](auto& q, int v) { q.enqueue(v); };
        auto leave = [](auto& q) { return q.dequeue(); };
        stack1::Stack s1(6);
        stack2::Stack s2;
        queue1::Queue q1(700);
        queue2::Queue q2;
        queue3::CircularQueue q3(6);
        queue4::Queue q4;
        checkEnds(s1, true, 6, push, pop);
        checkEnds(s2, true, 9999, push, pop);
        checkEnds(q1, false, 9999, join, leave);
        checkEnds(q2, false, 9999, join, leave);
        checkEnds(q3, false, 6, join, leave);
        checkEnds(q4, false, 9999, join, leave);
        deque1::Deque d(5);
        std::vector<int> plain;
        for (int k = 0; k < 300; k++) {
            int key = pick(1, 99), op = pick(0, 3);
            if (op < 2) {
                CHECK(raises<std::overflow_error>([&] { op ? d.addRear(key) : d.addFront(key); }) == (plain.size() == 5));
                if (plain.size() < 5) plain.insert(op ? plain.end() : plain.begin(), key);
            } else if (plain.empty()) CHECK(raises<std::underflow_error>([&] { op == 2 ? d.removeRear() : d.removeFront(); }) && d.isEmpty());
            else if (op == 2) { CHECK(d.removeRear() == plain.back()); plain.pop_back(); }
            else { CHECK(d.removeFront() == plain.front()); plain.erase(plain.begin()); }
        }
    }
    checkPriority<priority1::PriorityQueue>();
    checkPriority<priority2::PriorityQueue>();
    for (int t = 0; t < 5000; t++) {
        std::string text, left;
        for (int k = pick(0, 9); k > 0; k--) text += "()()[]{}a"[pick(0, 8)];
        for (char c : text) if (c != 'a') left += c;
        for (size_t n = left.size() + 1; n != left.size();) {
            n = left.size();
            for (const char* two : {"()", "[]", "{}"}) if (size_t at = left.find(two); at != std::string::npos) left.erase(at, 2);
        }
        CHECK(brackets::isBalanced(text) == left.empty());
    }
    for (int t = 0; t < 3000; t++) {
        std::string text = expression(pick(1, 8));
        double want = 0;
        if (raises<std::invalid_argument>([&] { want = cut(text); })) continue;   // it divides by zero
        std::istringstream in(prefix::toPrefix(text));
        CHECK(evaluating::evaluate(postfix::toPostfix(text)) == want && fromPrefix(in) == want);
    }
    CHECK(postfix::toPostfix("A ^ B ^ C") == "A B C ^ ^" && prefix::toPrefix("A ^ B ^ C") == "^ A ^ B C");
    CHECK(evaluating::evaluate("2 3 2 ^ ^") == 512);
    CHECK(raises<std::invalid_argument>([] { evaluating::evaluate("5 0 /"); }));
    std::cout << "c++ ok\n";
}
