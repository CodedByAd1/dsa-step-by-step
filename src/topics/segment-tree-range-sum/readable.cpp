#include <iostream>
#include <vector>
using namespace std;

// Sums of ranges. Places count from 0, and both ends of a range belong to it.
class SegmentTree {
public:
    SegmentTree(const vector<int>& numbers) : n(numbers.size()), sum(4 * n) { build(numbers, 1, 0, n - 1); }

    long long query(int first, int last) const { return query(1, 0, n - 1, first, last); }
    void change(int place, int value) { change(1, 0, n - 1, place, value); }

private:
    int n;
    vector<long long> sum;

    // The node stands for places lo to hi. Its halves are 2 * node and 2 * node + 1.
    void build(const vector<int>& numbers, int node, int lo, int hi) {
        if (lo == hi) {
            sum[node] = numbers[lo];
            return;
        }
        int mid = (lo + hi) / 2;
        build(numbers, 2 * node, lo, mid);
        build(numbers, 2 * node + 1, mid + 1, hi);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }

    long long query(int node, int lo, int hi, int first, int last) const {
        if (hi < first || last < lo) return 0;               // outside
        if (first <= lo && hi <= last) return sum[node];      // completely inside
        int mid = (lo + hi) / 2;
        return query(2 * node, lo, mid, first, last) + query(2 * node + 1, mid + 1, hi, first, last);
    }

    void change(int node, int lo, int hi, int place, int value) {
        if (lo == hi) {
            sum[node] = value;
            return;
        }
        int mid = (lo + hi) / 2;
        if (place <= mid) change(2 * node, lo, mid, place, value);
        else change(2 * node + 1, mid + 1, hi, place, value);
        sum[node] = sum[2 * node] + sum[2 * node + 1];
    }
};

int main() {
    SegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(2, 6) << '\n';   // 20
    tree.change(3, 9);
    cout << tree.query(2, 6) << '\n';   // 26
}
