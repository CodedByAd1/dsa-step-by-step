// Runs the greedy and compression programs in C++ on random inputs, and checks them against simple methods.
#include <algorithm>
#include <climits>
#include <cmath>
#include <functional>
#include <iostream>
#include <map>
#include <memory>
#include <numeric>
#include <queue>
#include <random>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

#define main demo
namespace bag {
#include "../src/topics/fractional-knapsack/readable.cpp"
}
namespace hall {
#include "../src/topics/activity-selection/readable.cpp"
}
namespace jobs1 {
#include "../src/topics/job-sequencing-with-deadlines-greedy/readable.cpp"
}
namespace jobs2 {
#include "../src/topics/job-sequencing-with-deadlines-greedy/optimized.cpp"
}
namespace mrg {
#include "../src/topics/optimal-merge-pattern/readable.cpp"
}
namespace huf {
#include "../src/topics/huffman-coding/readable.cpp"
}
namespace rle {
#include "../src/topics/run-length-encoding/readable.cpp"
}
namespace lz1 {
#include "../src/topics/lz77/readable.cpp"
}
namespace lz2 {
#include "../src/topics/lz77/optimized.cpp"
}
namespace lzw {
#include "../src/topics/lzw/readable.cpp"
}
namespace bwt1 {
#include "../src/topics/burrows-wheeler-transform/readable.cpp"
}
namespace bwt2 {
#include "../src/topics/burrows-wheeler-transform/optimized.cpp"
}
namespace ari {
#include "../src/topics/arithmetic-coding/readable.cpp"
}
#undef main
using namespace std;

mt19937 rng(29);
int pick(int a, int b) { return uniform_int_distribution<int>(a, b)(rng); }
void check(bool ok, const string& what) {
    if (!ok) {
        cout << "wrong: " << what << '\n';
        exit(1);
    }
}

int least(vector<int> a) {
    if (a.size() < 2) return 0;
    int best = INT_MAX;
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = i + 1; j < a.size(); j++) {
            vector<int> rest = {a[i] + a[j]};
            for (size_t k = 0; k < a.size(); k++) if (k != i && k != j) rest.push_back(a[k]);
            best = min(best, a[i] + a[j] + least(rest));
        }
    return best;
}

int main() {
    for (int t = 0; t < 200; t++) {
        vector<bag::Item> items(pick(1, 8));
        vector<double> pieces;
        for (auto& i : items) {
            i = {(double)pick(1, 20), (double)pick(1, 60)};
            for (int k = 0; k < i.weight; k++) pieces.push_back(i.value / i.weight);
        }
        int size = pick(1, 60);
        sort(pieces.rbegin(), pieces.rend());
        double want = accumulate(pieces.begin(), pieces.begin() + min<int>(size, pieces.size()), 0.0);
        check(abs(bag::fractionalKnapsack(items, size) - want) < 1e-6, "fractional knapsack");

        vector<hall::Activity> times(pick(1, 8));
        for (auto& a : times) { a.start = pick(0, 15); a.end = a.start + pick(1, 6); }
        size_t most = 0;
        for (int m = 0; m < 1 << times.size(); m++) {
            vector<hall::Activity> s;
            for (size_t i = 0; i < times.size(); i++) if (m >> i & 1) s.push_back(times[i]);
            bool apart = true;
            for (size_t i = 0; i < s.size(); i++) for (size_t j = 0; j < i; j++) apart &= s[i].end <= s[j].start || s[j].end <= s[i].start;
            if (apart) most = max(most, s.size());
        }
        check(hall::selectActivities(times).size() == most, "activity selection");

        vector<jobs1::Job> work(pick(1, 8));
        vector<jobs2::Job> same;
        for (auto& j : work) { j = {pick(1, 6), pick(1, 90)}; same.push_back({j.deadline, j.profit}); }
        int best = 0;
        for (int m = 0; m < 1 << work.size(); m++) {
            vector<pair<int, int>> s;
            for (size_t i = 0; i < work.size(); i++) if (m >> i & 1) s.push_back({work[i].deadline, work[i].profit});
            sort(s.begin(), s.end());
            bool ok = true;
            int sum = 0;
            for (size_t i = 0; i < s.size(); i++) { ok &= s[i].first > (int)i; sum += s[i].second; }
            if (ok) best = max(best, sum);
        }
        check(jobs1::jobSequencing(work) == best && jobs2::jobSequencing(same) == best, "job sequencing");
    }
    for (int t = 0; t < 60; t++) {
        vector<int> sizes(pick(1, 5));
        for (int& s : sizes) s = pick(1, 40);
        check(mrg::optimalMerge(sizes) == least(sizes), "optimal merge");
    }
    for (int t = 0; t < 300; t++) {
        string text;
        int kinds = pick(1, 6);
        for (int n = pick(1, 60); n > 0; n--) text += (char)('A' + pick(0, kinds - 1));
        auto codes = huf::huffmanCodes(text);
        string bits = huf::encode(text, codes);
        check(huf::decode(bits, codes) == text, "huffman");
        map<char, int> counts;
        for (char c : text) counts[c]++;
        vector<int> all;
        for (auto& c : counts) all.push_back(c.second);
        if (all.size() > 1 && all.size() < 6) check((int)bits.size() == least(all), "huffman is shortest");
        check(rle::decode(rle::encode(text)) == text, "run-length");
        check(lz1::decode(lz1::encode(text)) == text && lz2::decode(lz2::encode(text)) == text, "lz77");
        check(lzw::decode(lzw::encode(text)) == text, "lzw");
        string last = bwt1::transform(text);
        check(last == bwt2::transform(text) && bwt1::restore(last) == text, "burrows-wheeler");
        string few = text.substr(0, 10);
        auto parts = ari::model(few);
        check(ari::decode(ari::encode(few, parts), few.size(), parts) == few, "arithmetic coding");
    }
    cout << "greedy ok\n";
}
