// Runs the C++ programs for searching, selection and hashing against separate, simpler methods.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <iterator>
#include <memory>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>

#define main demo
namespace seq1 {
#include "../src/topics/sequential-search/readable.cpp"
}
namespace seq2 {
#include "../src/topics/sequential-search/optimized.cpp"
}
namespace bin1 {
#include "../src/topics/binary-search/readable.cpp"
}
namespace bin2 {
#include "../src/topics/binary-search/optimized.cpp"
}
namespace jump {
#include "../src/topics/jump-search/readable.cpp"
}
namespace interpolation {
#include "../src/topics/interpolation-search/readable.cpp"
}
namespace exponential {
#include "../src/topics/exponential-search/readable.cpp"
}
namespace ends1 {
#include "../src/topics/finding-minimum-and-maximum-divide-and-conquer/readable.cpp"
}
namespace ends2 {
#include "../src/topics/finding-minimum-and-maximum-divide-and-conquer/optimized.cpp"
}
namespace quick1 {
#include "../src/topics/kth-smallest-quickselect/readable.cpp"
}
namespace quick2 {
#include "../src/topics/kth-smallest-quickselect/optimized.cpp"
}
namespace random1 {
#include "../src/topics/kth-smallest-randomized-select/readable.cpp"
}
namespace random2 {
#include "../src/topics/kth-smallest-randomized-select/optimized.cpp"
}
namespace medians {
#include "../src/topics/kth-smallest-median-of-medians/readable.cpp"
}
namespace heap1 {
#include "../src/topics/kth-smallest-using-a-heap/readable.cpp"
}
namespace heap2 {
#include "../src/topics/kth-smallest-using-a-heap/optimized.cpp"
}
namespace sampling {
#include "../src/topics/approximate-selection-by-sampling/readable.cpp"
}
namespace functions {
#include "../src/topics/dictionary-and-hash-functions-division-multiplication-mid-square-folding/readable.cpp"
}
namespace chaining {
#include "../src/topics/separate-chaining/readable.cpp"
}
namespace linear1 {
#include "../src/topics/linear-probing/readable.cpp"
}
namespace linear2 {
#include "../src/topics/linear-probing/optimized.cpp"
}
namespace quadratic {
#include "../src/topics/quadratic-probing/readable.cpp"
}
namespace twice {
#include "../src/topics/double-hashing/readable.cpp"
}
namespace growing {
#include "../src/topics/rehashing/readable.cpp"
}
namespace cuckoo {
#include "../src/topics/cuckoo-hashing/readable.cpp"
}
namespace universal {
#include "../src/topics/universal-hashing/readable.cpp"
}
namespace perfect {
#include "../src/topics/perfect-hashing/readable.cpp"
}
namespace extendible {
#include "../src/topics/extendible-hashing/readable.cpp"
}
namespace bloom1 {
#include "../src/topics/bloom-filter/readable.cpp"
}
namespace bloom2 {
#include "../src/topics/bloom-filter/optimized.cpp"
}
#undef main

#define CHECK(...) do { if (!(__VA_ARGS__)) { std::cerr << "line " << __LINE__ << ": " << #__VA_ARGS__ << "\n"; std::exit(1); } } while (0)

std::mt19937 rng(9);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }
using List = std::vector<int>;

List anyList(int t) {
    const int tops[] = {5, 40, 1000000000};
    int top = tops[pick(0, 2)];
    List a(pick(1, 60));
    for (int& v : a) v = pick(-top, top);
    if (t % 3 == 0) std::sort(a.begin(), a.end());
    if (t % 3 == 1) std::sort(a.rbegin(), a.rend());
    return a;
}

void searching() {
    for (int t = 0; t < 4000; t++) {
        List a = anyList(t), b = a;
        std::sort(b.begin(), b.end());
        for (int x : {a[pick(0, (int)a.size() - 1)], pick(-45, 45), b.front() - 1, b.back() + 1, a.front(), a.back()}) {
            bool there = std::binary_search(b.begin(), b.end(), x);
            auto right = [&](const List& in, int i) { return there ? i >= 0 && i < (int)in.size() && in[i] == x : i == -1; };
            List c = a;
            CHECK(right(a, seq1::sequentialSearch(a, x)) && right(a, seq2::sequentialSearch(c, x)) && c == a);
            CHECK(right(b, bin1::binarySearch(b, x)) && right(b, bin2::binarySearch(b, x)) && right(b, jump::jumpSearch(b, x)));
            CHECK(right(b, interpolation::interpolationSearch(b, x)) && right(b, exponential::exponentialSearch(b, x)));
            if (there) CHECK(bin2::binarySearch(b, x) == std::lower_bound(b.begin(), b.end(), x) - b.begin());
        }
    }
    List none;
    CHECK(seq1::sequentialSearch(none, 1) == -1 && seq2::sequentialSearch(none, 1) == -1 && bin1::binarySearch(none, 1) == -1 && bin2::binarySearch(none, 1) == -1);
    CHECK(jump::jumpSearch(none, 1) == -1 && interpolation::interpolationSearch(none, 1) == -1 && exponential::exponentialSearch(none, 1) == -1);
}

void selecting() {
    for (int t = 0; t < 4000; t++) {
        const List a = anyList(t);
        List b = a;
        std::sort(b.begin(), b.end());
        std::pair<int, int> ends(b.front(), b.back());
        CHECK(ends1::minMax(a, 0, (int)a.size() - 1) == ends && ends2::minMax(a) == ends);
        int k = pick(1, (int)a.size()), want = b[k - 1];
        for (auto f : {quick1::kthSmallest, quick2::kthSmallest, random1::kthSmallest, random2::kthSmallest, medians::kthSmallest}) {
            List c = a;
            CHECK(f(c, k) == want);
        }
        CHECK(heap1::kthSmallest(a, k) == want && heap2::kthSmallest(a, k) == want);
        CHECK(std::count(a.begin(), a.end(), sampling::approximateSelect(a, k)));
    }
    List slow(200000);
    for (int i = 0; i < (int)slow.size(); i++) slow[i] = i;
    CHECK(medians::kthSmallest(slow, 70000) == 69999);
}

template <class Table> constexpr auto canErase(int) -> decltype(std::declval<Table>().erase(1), true) { return true; }
template <class Table> constexpr bool canErase(long) { return false; }

template <class Table> void tables(int room) {
    for (int t = 0; t < 600; t++) {
        Table table;
        std::set<int> keys;
        const int tops[] = {30, 99, 1000000}, steps[] = {1, 1, 11, 8};
        int top = tops[pick(0, 2)], step = steps[pick(0, 3)];
        for (int i = 0; i < 120; i++) {
            int key = step * pick(0, top), what = pick(1, 4);
            if (what < 3 && (keys.count(key) || (int)keys.size() < room)) {
                table.insert(key);
                keys.insert(key);
            } else if constexpr (canErase<Table>(0)) {
                if (what == 3) {
                    if (!keys.empty() && pick(0, 1)) key = *keys.begin();
                    table.erase(key);
                    keys.erase(key);
                }
            }
            CHECK(table.search(key) == (keys.count(key) > 0));
            for (int k : keys) CHECK(table.search(k));
        }
    }
}

void hashing() {
    tables<chaining::HashTable>(40);
    tables<linear1::HashTable>(10);
    tables<linear2::HashTable>(10);
    tables<quadratic::HashTable>(5);
    tables<twice::HashTable>(10);
    tables<cuckoo::HashTable>(40);
    tables<growing::HashTable>(60);
    tables<extendible::ExtendibleHash>(60);
    linear1::HashTable one;
    linear2::HashTable two;
    quadratic::HashTable three;
    for (int i = 0; i < 13; i++) CHECK(one.insert(11 * i) == (i < 11) && two.insert(11 * i) == (i < 10) && three.insert(11 * i) == (i < 6));

    for (int t = 0; t < 500; t++) {
        std::set<int> once;
        for (int i = pick(0, 40); i > 0; i--) once.insert(pick(0, t % 2 ? 100 : 1000000));
        perfect::PerfectHash table(List(once.begin(), once.end()));
        size_t places = 0;
        for (auto& g : table.groups) places += g.table.size();
        CHECK(places < 4 * std::max<size_t>(1, once.size()));
        for (int k : once) CHECK(table.search(k));
        for (int i = 0; i < 20; i++) CHECK(!table.search(pick(1000001, 2000000)));
    }
    CHECK(functions::division(1234, 97) == 70 && functions::multiplication(123456, 10000) == 41 && functions::midSquare(3205, 100) == 72 && functions::folding(123456, 1000) == 579);
    for (int t = 0; t < 5000; t++) {
        int key = pick(1, 999999), m = pick(2, 1000);
        for (auto h : {functions::division, functions::multiplication, functions::midSquare, functions::folding}) CHECK(h(key, m) >= 0 && h(key, m) < m);
    }
    functions::Dictionary names(7, functions::folding);
    names.set(3, "a");
    names.set(10, "b");
    names.set(3, "c");
    CHECK(names.get(3) == "c" && names.get(10) == "b" && names.get(17) == "none");
    for (int n : {0, 1, 5000}) {
        bloom2::BloomFilter seen(n);
        for (int k = 0; k < n; k++) seen.add(k);
        int wrong = 0;
        for (int k = 0; k < n; k++) CHECK(seen.check(k));
        for (int k = n; k < n + 10000; k++) wrong += seen.check(k);
        CHECK(wrong < 200);
    }
    for (int t = 0; t < 500; t++) {
        bloom1::BloomFilter seen(t % 2 ? 16 : 64);
        List keys(pick(0, 6));
        for (int& k : keys) seen.add(k = pick(0, 1000));
        for (int k : keys) CHECK(seen.check(k));
    }
}

int main() {
    searching();
    selecting();
    hashing();
    std::cout << "hashes ok\n";
}
