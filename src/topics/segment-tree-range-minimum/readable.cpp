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

    // The box stands for places lo to hi. Its halves are 2 * box and 2 * box + 1.
    void build(const vector<int>& numbers, int box, int lo, int hi) {
        if (lo == hi) {
            least[box] = numbers[lo];
            return;
        }
        int mid = (lo + hi) / 2;
        build(numbers, 2 * box, lo, mid);
        build(numbers, 2 * box + 1, mid + 1, hi);
        least[box] = min(least[2 * box], least[2 * box + 1]);
    }

    int query(int box, int lo, int hi, int first, int last) const {
        if (hi < first || last < lo) return INT_MAX;             // outside
        if (first <= lo && hi <= last) return least[box];      // completely inside
        int mid = (lo + hi) / 2;
        return min(query(2 * box, lo, mid, first, last), query(2 * box + 1, mid + 1, hi, first, last));
    }

    void change(int box, int lo, int hi, int place, int value) {
        if (lo == hi) {
            least[box] = value;
            return;
        }
        int mid = (lo + hi) / 2;
        if (place <= mid) change(2 * box, lo, mid, place, value);
        else change(2 * box + 1, mid + 1, hi, place, value);
        least[box] = min(least[2 * box], least[2 * box + 1]);
    }
};

int main() {
    SegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(2, 6) << '\n';   // 2
    tree.change(4, 9);
    cout << tree.query(2, 6) << '\n';   // 2
}
