// Runs the programs about ranges, intervals and points in C++ on random inputs, and checks them against simple methods.
#include <algorithm>
#include <climits>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <memory>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>

#define main demo
namespace prefix {
#include "../src/topics/prefix-sums-static-range-sum/readable.cpp"
}
namespace sum1 {
#include "../src/topics/segment-tree-range-sum/readable.cpp"
}
namespace sum2 {
#include "../src/topics/segment-tree-range-sum/optimized.cpp"
}
namespace min1 {
#include "../src/topics/segment-tree-range-minimum/readable.cpp"
}
namespace min2 {
#include "../src/topics/segment-tree-range-minimum/optimized.cpp"
}
namespace fen {
#include "../src/topics/fenwick-tree/readable.cpp"
}
namespace sparse {
#include "../src/topics/sparse-table/readable.cpp"
}
namespace blocks {
#include "../src/topics/square-root-decomposition/readable.cpp"
}
namespace lazy {
#include "../src/topics/segment-tree-range-update-with-lazy-propagation/readable.cpp"
}
namespace dyn {
#include "../src/topics/dynamic-segment-tree/readable.cpp"
}
namespace stab {
#include "../src/topics/segment-tree-for-intervals-stabbing-queries/readable.cpp"
}
namespace itree {
#include "../src/topics/interval-tree/readable.cpp"
}
namespace quad {
#include "../src/topics/point-quadtree/readable.cpp"
}
namespace region {
#include "../src/topics/region-quadtree/readable.cpp"
}
namespace rtree {
#include "../src/topics/range-tree/readable.cpp"
}
namespace boxes {
#include "../src/topics/r-tree/readable.cpp"
}
namespace tv {
#include "../src/topics/tv-tree/readable.cpp"
}
#undef main

std::mt19937 rng(33);
int pick(int lo, int hi) { return std::uniform_int_distribution<int>(lo, hi)(rng); }
void check(bool ok, const char* what) {
    if (!ok) {
        std::cout << "wrong: " << what << std::endl;
        std::exit(1);
    }
}

int main() {
    using std::vector; using std::pair; using std::min; using std::max;
    for (int round = 0; round < 300; round++) {
        int n = pick(1, 20);
        vector<int> a(n);
        for (int& x : a) x = pick(-20, 99);
        vector<int> b = a;
        auto total = [&](const vector<int>& v, int i, int j) { long long s = 0; for (; i <= j; i++) s += v[i]; return s; };
        auto least = [&](const vector<int>& v, int i, int j) { return *std::min_element(v.begin() + i, v.begin() + j + 1); };
        auto range = [&](int lo, int hi) { int i = pick(lo, hi), j = pick(lo, hi); return pair<int, int>(min(i, j), max(i, j)); };
        auto sums = prefix::prefixSums(a);
        sparse::SparseTable st(a);
        for (int k = 0; k < 10; k++) {
            auto [i, j] = range(0, n - 1);
            check(prefix::rangeSum(sums, i, j) == total(a, i, j), "prefix sums");
            check(st.smallest(i, j) == least(a, i, j), "sparse table");
        }
        sum1::SegmentTree s1(a); sum2::SegmentTree s2(a); min1::SegmentTree m1(a); min2::SegmentTree m2(a);
        fen::FenwickTree f(a); blocks::SqrtBlocks q(a); lazy::LazySegmentTree z(b);
        for (int k = 0; k < 20; k++) {
            if (pick(0, 1)) {
                auto [i, j] = range(0, n - 1);
                int value = pick(-20, 99), more = pick(-9, 9);
                s1.change(i, value); s2.change(i, value); m1.change(i, value); m2.change(i, value); q.change(i, value);
                f.add(i + 1, value - a[i]);
                a[i] = value;
                z.add(i, j, more);
                for (int p = i; p <= j; p++) b[p] += more;
            }
            auto [i, j] = range(0, n - 1);
            long long right = total(a, i, j);
            check(s1.query(i, j) == right && s2.query(i, j) == right && q.query(i, j) == right && f.query(i + 1, j + 1) == right, "range sum");
            check(m1.query(i, j) == least(a, i, j) && m2.query(i, j) == least(a, i, j), "range minimum");
            check(z.query(i, j) == total(b, i, j), "lazy");
        }

        int size = vector<int>{1, 7, 64, 1000000000}[pick(0, 3)];
        dyn::DynamicSegmentTree d(size);
        vector<pair<int, int>> puts;
        for (int k = 0; k < 10; k++) {
            puts.push_back({pick(1, size), pick(1, 99)});
            d.add(puts.back().first, puts.back().second);
            auto [i, j] = range(1, size);
            long long right = 0;
            for (auto [p, v] : puts) if (i <= p && p <= j) right += v;
            check(d.query(i, j) == right, "dynamic segment tree");
        }

        vector<pair<int, int>> spans(pick(0, 12));
        for (auto& s : spans) s = range(1, 16);
        stab::IntervalSegmentTree tree(spans, 16);
        auto root = itree::build(spans);
        for (int place = 1; place <= 16; place++) {
            vector<int> right;
            vector<pair<int, int>> ends, found;
            for (size_t i = 0; i < spans.size(); i++) if (spans[i].first <= place && place <= spans[i].second) {
                right.push_back(i);
                ends.push_back(spans[i]);
            }
            auto got = tree.containing(place);
            std::sort(got.begin(), got.end());
            check(got == right, "segment tree for intervals");
            std::sort(ends.begin(), ends.end());
            itree::containing(root, place, found);
            check(found == ends, "interval tree");
        }

        int top = vector<int>{4, 20, 100}[pick(0, 2)];
        std::set<pair<int, int>> kept;
        for (int k = pick(1, 25); k > 0; k--) kept.insert({pick(0, top), pick(0, top)});
        vector<pair<int, int>> points(kept.begin(), kept.end());
        vector<rtree::Point> byX;
        for (auto [x, y] : points) byX.push_back({x, y});
        auto rt = rtree::build(byX, 0, byX.size());
        std::shuffle(points.begin(), points.end(), rng);
        std::unique_ptr<quad::Node> qt;
        boxes::Link bt;
        for (auto [x, y] : points) { quad::insert(qt, x, y); boxes::insert(bt, x, y); }
        for (int k = 0; k < 10; k++) {
            auto [x1, x2] = range(0, top);
            auto [y1, y2] = range(0, top);
            vector<pair<int, int>> right, one, two, three;
            for (auto [x, y] : kept) if (x1 <= x && x <= x2 && y1 <= y && y <= y2) right.push_back({x, y});
            quad::find(qt, {x1, y1, x2, y2}, one);
            vector<rtree::Point> found;
            rtree::find(*rt, {x1, y1, x2, y2}, found);
            for (auto p : found) two.push_back({p.x, p.y});
            boxes::find(*bt, {x1, y1, x2, y2}, three);
            for (auto* v : {&one, &two, &three}) { std::sort(v->begin(), v->end()); check(*v == right, "points in a window"); }
        }

        int side = 1 << pick(0, 3), step = pick(1, 2);
        vector<std::string> rough(8, std::string(8, '.')), picture(side, std::string(side, '.'));
        for (auto& r : rough) for (char& c : r) c = pick(0, 1) ? '#' : '.';
        for (int y = 0; y < side; y++) for (int x = 0; x < side; x++) picture[y][x] = rough[y / step][x / step];
        auto rq = region::build(picture, 0, 0, side);
        for (int y = 0; y < side; y++) for (int x = 0; x < side; x++) check(region::pixel(*rq, side, y, x) == picture[y][x], "region quadtree");

        int dims = pick(1, 6);
        vector<tv::Vector> vectors(pick(1, 15), tv::Vector(dims));
        for (auto& v : vectors) for (int k = 0; k < dims; k++) v[k] = pick(0, k < 2 ? 3 : 9);
        tv::Vector wanted(dims);
        for (int& x : wanted) x = pick(0, 9);
        int right = INT_MAX;
        for (auto& v : vectors) right = min(right, tv::distanceOf(v, wanted));
        tv::Best best;
        tv::nearest(tv::Node(vectors), wanted, best);
        check(best.distance == right && tv::distanceOf(best.vector, wanted) == right, "TV-tree");
    }
    std::cout << "ranges ok" << std::endl;
}
