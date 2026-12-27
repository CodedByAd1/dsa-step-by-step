#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Finds all intervals that contain a place. Places go from 1 to size.
class IntervalSegmentTree {
public:
    IntervalSegmentTree(const vector<pair<int, int>>& intervals, int size) : size(size), names(4 * size) {
        for (size_t i = 0; i < intervals.size(); i++) store(1, 1, size, i, intervals[i].first, intervals[i].second);
    }

    vector<int> containing(int place) const {
        vector<int> found;
        for (int node = 1, lo = 1, hi = size;;) {
            found.insert(found.end(), names[node].begin(), names[node].end());
            if (lo == hi) return found;
            int mid = (lo + hi) / 2;
            if (place <= mid) {
                node = 2 * node;
                hi = mid;
            } else {
                node = 2 * node + 1;
                lo = mid + 1;
            }
        }
    }

private:
    int size;
    vector<vector<int>> names;          // the intervals written into each node

    void store(int node, int lo, int hi, int i, int start, int end) {
        if (hi < start || end < lo) return;
        if (start <= lo && hi <= end) {          // the node lies inside the interval
            names[node].push_back(i);
            return;
        }
        int mid = (lo + hi) / 2;
        store(2 * node, lo, mid, i, start, end);
        store(2 * node + 1, mid + 1, hi, i, start, end);
    }
};

int main() {
    IntervalSegmentTree tree({{2, 6}, {5, 11}, {1, 3}, {8, 14}, {10, 16}, {4, 5}}, 16);
    vector<int> found = tree.containing(12);
    sort(found.begin(), found.end());
    for (int i : found) cout << i << ' ';   // 3 4
    cout << '\n';
}
