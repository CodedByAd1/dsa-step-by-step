#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

// The smallest number of a range. Places count from 0, and both ends of a range belong to it.
class SegmentTree {
public:
    SegmentTree(const vector<int>& numbers) : n(numbers.size()), least(4 * n) { build(numbers, 1, 0, n - 1); }

    int query(int first, int last) const { return query(1, 0, n - 1, first, last); }
    void change(int place, int value) { change(1, 0, n - 1, place, value); }

private:
    int n;
    vector<int> least;

    // The node stands for places lo to hi. Its halves are 2 * node and 2 * node + 1.
    void build(const vector<int>& numbers, int node, int lo, int hi) {
        if (lo == hi) {
            least[node] = numbers[lo];
            return;
        }
        int mid = (lo + hi) / 2;
        build(numbers, 2 * node, lo, mid);
        build(numbers, 2 * node + 1, mid + 1, hi);
        least[node] = min(least[2 * node], least[2 * node + 1]);
    }

    int query(int node, int lo, int hi, int first, int last) const {
        if (hi < first || last < lo) return INT_MAX;             // outside
        if (first <= lo && hi <= last) return least[node];      // completely inside
        int mid = (lo + hi) / 2;
        return min(query(2 * node, lo, mid, first, last), query(2 * node + 1, mid + 1, hi, first, last));
    }

    void change(int node, int lo, int hi, int place, int value) {
        if (lo == hi) {
            least[node] = value;
            return;
        }
        int mid = (lo + hi) / 2;
        if (place <= mid) change(2 * node, lo, mid, place, value);
        else change(2 * node + 1, mid + 1, hi, place, value);
        least[node] = min(least[2 * node], least[2 * node + 1]);
    }
};

int main() {
    SegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(2, 6) << '\n';   // 2
    tree.change(4, 9);
    cout << tree.query(2, 6) << '\n';   // 2
}
