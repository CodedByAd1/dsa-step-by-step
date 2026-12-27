// Runs the C++ programs for heaps on random operations, and checks them against a plain multiset.
#include <algorithm>
#include <cstdlib>
#include <functional>
#include <initializer_list>
#include <iostream>
#include <map>
#include <memory>
#include <queue>
#include <random>
#include <set>
#include <stdexcept>
#include <unordered_set>
#include <utility>
#include <vector>

#define main demo
namespace min1 {
#include "../src/topics/min-heap/readable.cpp"
}
namespace min2 {
#include "../src/topics/min-heap/optimized.cpp"
}
namespace max1 {
#include "../src/topics/max-heap/readable.cpp"
}
namespace dary {
#include "../src/topics/d-ary-heap/readable.cpp"
}
namespace build1 {
#include "../src/topics/building-a-heap-in-linear-time/readable.cpp"
}
namespace build2 {
#include "../src/topics/building-a-heap-in-linear-time/optimized.cpp"
}
namespace minmax {
#include "../src/topics/min-max-heap/readable.cpp"
}
namespace deap {
#include "../src/topics/deap/readable.cpp"
}
namespace leftist {
#include "../src/topics/leftist-heap/readable.cpp"
}
namespace skew1 {
#include "../src/topics/skew-heap/readable.cpp"
}
namespace skew2 {
#include "../src/topics/skew-heap/optimized.cpp"
}
namespace binomial {
#include "../src/topics/binomial-heap/readable.cpp"
}
namespace lazy {
#include "../src/topics/lazy-binomial-heap/readable.cpp"
}
namespace fibonacci {
#include "../src/topics/fibonacci-heap/readable.cpp"
}
namespace pairing1 {
#include "../src/topics/pairing-heap/readable.cpp"
}
namespace pairing2 {
#include "../src/topics/pairing-heap/optimized.cpp"
}
namespace both {
#include "../src/topics/heap-and-search-tree-compared/readable.cpp"
}
#undef main

#define CHECK(...) do { if (!(__VA_ARGS__)) { std::cerr << "line " << __LINE__ << ": " #__VA_ARGS__ << '\n'; std::exit(1); } } while (0)
std::mt19937 rng(5);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }
int popFirst(std::multiset<int>& keys) { int k = *keys.begin(); keys.erase(keys.begin()); return k; }
int popLast(std::multiset<int>& keys) { int k = *keys.rbegin(); keys.erase(std::prev(keys.end())); return k; }

template <class Heap> void basic() {
    for (int t = 0; t < 200; t++) {
        Heap heap;
        std::multiset<int> keys;
        const int top = t % 2 ? 5 : 1000;
        for (int i = 0; i < 300; i++) {
            if (keys.empty() || pick(0, 9) < 5) {
                int k = pick(-top, top);
                heap.insert(k);
                keys.insert(k);
            } else {
                CHECK(heap.smallest() == *keys.begin());
                CHECK(heap.removeSmallest() == popFirst(keys));
            }
            CHECK(heap.isEmpty() == keys.empty());
        }
    }
    Heap empty;
    bool refused = false;
    try { empty.removeSmallest(); } catch (const std::underflow_error&) { refused = true; }
    CHECK(refused);
}
template <class Heap> void lowerByKey() {
    for (int t = 0; t < 200; t++) {
        Heap heap;
        std::multiset<int> keys;
        for (int i = 0; i < 60; i++) { int k = pick(0, t % 2 ? 9 : 500); heap.insert(k); keys.insert(k); }
        while (!keys.empty()) {
            int k = *std::next(keys.begin(), pick(0, keys.size() - 1)), next = k - pick(0, 90);
            heap.lowerKey(k, next);
            keys.erase(keys.find(k));
            keys.insert(next);
            CHECK(heap.removeSmallest() == popFirst(keys));
        }
    }
}
/** Every key is used once, so a key tells which node it is in. */
template <class Heap> void lowerByNode() {
    for (int t = 0; t < 300; t++) {
        Heap heap;
        std::map<int, decltype(heap.insert(0))> at;
        for (int i = 0; i < 400; i++) {
            int what = pick(0, 9);
            if (at.empty() || what < 4) {
                int k = pick(0, 1000000);
                if (!at.count(k)) at[k] = heap.insert(k);
            } else if (what < 6) {
                CHECK(heap.removeSmallest() == at.begin()->first);
                at.erase(at.begin());
            } else {
                auto it = std::next(at.begin(), pick(0, at.size() - 1));
                int next = it->first - pick(1, 300000);
                if (at.count(next)) continue;
                auto node = it->second;
                heap.lowerKey(node, next);
                at.erase(it);
                at[next] = node;
            }
        }
    }
}
template <class Heap> void merging() {
    for (int t = 0; t < 300; t++) {
        Heap a, b;
        std::multiset<int> keys;
        for (int i = pick(0, 40); i > 0; i--) { int k = pick(0, 50); (pick(0, 2) ? a : b).insert(k); keys.insert(k); }
        a.mergeWith(b);
        CHECK(b.isEmpty());
        while (!keys.empty()) CHECK(a.removeSmallest() == popFirst(keys));
        CHECK(a.isEmpty());
    }
}
template <class Heap> void twoEnds() {
    basic<Heap>();
    for (int t = 0; t < 400; t++) {
        Heap heap;
        std::multiset<int> keys;
        for (int i = 0; i < 300; i++) {
            if (keys.empty() || pick(0, 9) < 5) { int k = pick(0, t % 2 ? 6 : 900); heap.insert(k); keys.insert(k); continue; }
            CHECK(heap.smallest() == *keys.begin() && heap.largest() == *keys.rbegin());
            if (pick(0, 1)) CHECK(heap.removeSmallest() == popFirst(keys));
            else CHECK(heap.removeLargest() == popLast(keys));
        }
    }
}

int main() {
    basic<min1::MinHeap>(); basic<min2::MinHeap>(); basic<dary::DAryHeap>(); basic<leftist::LeftistHeap>(); basic<skew1::SkewHeap>(); basic<skew2::SkewHeap>();
    basic<binomial::BinomialHeap>(); basic<lazy::LazyBinomialHeap>(); basic<fibonacci::FibonacciHeap>(); basic<pairing1::PairingHeap>(); basic<pairing2::PairingHeap>();
    twoEnds<minmax::MinMaxHeap>(); twoEnds<deap::Deap>();
    lowerByKey<min1::MinHeap>(); lowerByKey<dary::DAryHeap>(); lowerByKey<binomial::BinomialHeap>();
    lowerByNode<min2::MinHeap>(); lowerByNode<fibonacci::FibonacciHeap>(); lowerByNode<pairing1::PairingHeap>(); lowerByNode<pairing2::PairingHeap>();
    merging<leftist::LeftistHeap>(); merging<skew1::SkewHeap>(); merging<skew2::SkewHeap>(); merging<binomial::BinomialHeap>();
    merging<lazy::LazyBinomialHeap>(); merging<fibonacci::FibonacciHeap>(); merging<pairing1::PairingHeap>(); merging<pairing2::PairingHeap>();

    for (int t = 0; t < 500; t++) {
        max1::MaxHeap heap;
        std::multiset<int> keys;
        std::vector<int> a(pick(0, 60));
        for (int& x : a) { x = pick(0, t % 2 ? 6 : 900); heap.insert(x); keys.insert(x); }
        for (auto build : {build1::buildHeap, build2::buildHeap}) {
            auto b = a;
            build(b);
            CHECK(std::is_heap(b.begin(), b.end()) && std::multiset<int>(b.begin(), b.end()) == keys);
        }
        both::Heap one;
        both::SearchTree two;
        for (int x : a) { one.push(x); two.insert(x); }
        for (int k = 0; k < 40; k++) CHECK(one.search(k).found == (keys.count(k) > 0) && two.search(k).found == (keys.count(k) > 0));
        for (int k : keys) CHECK(one.removeSmallest() == k && two.removeSmallest() == k);
        while (!keys.empty()) {
            int k = *std::next(keys.begin(), pick(0, keys.size() - 1)), next = k + pick(0, 50);
            heap.raiseKey(k, next);
            keys.erase(keys.find(k));
            keys.insert(next);
            CHECK(heap.largest() == *keys.rbegin() && heap.removeLargest() == popLast(keys));
        }
    }
    // Falling keys give a left side as long as the heap. Freeing it must not run out of stack.
    { leftist::LeftistHeap h; for (int k = 300000; k > 0; k--) h.insert(k); }
    { skew1::SkewHeap h; for (int k = 300000; k > 0; k--) h.insert(k); }
    std::cout << "heaps ok\n";
}
