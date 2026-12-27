#include <algorithm>
#include <iostream>
#include <memory>
#include <utility>
#include <vector>
using namespace std;

using Interval = pair<int, int>;        // where it begins and where it ends

struct Node {
    Interval interval;
    int last;                           // the latest end in this part of the tree
    unique_ptr<Node> left, right;
};

// Builds a balanced tree from the sorted intervals lo to hi - 1.
unique_ptr<Node> make(const vector<Interval>& sorted, int lo, int hi) {
    if (lo >= hi) return nullptr;
    int mid = (lo + hi) / 2;
    auto node = make_unique<Node>();
    node->interval = sorted[mid];
    node->last = sorted[mid].second;
    node->left = make(sorted, lo, mid);
    node->right = make(sorted, mid + 1, hi);
    if (node->left) node->last = max(node->last, node->left->last);
    if (node->right) node->last = max(node->last, node->right->last);
    return node;
}

unique_ptr<Node> build(vector<Interval> intervals) {
    sort(intervals.begin(), intervals.end());
    return make(intervals, 0, intervals.size());
}

// Adds all intervals that contain the place to found.
void containing(const unique_ptr<Node>& node, int place, vector<Interval>& found) {
    if (!node || node->last < place) return;             // nothing here reaches the place
    containing(node->left, place, found);
    auto [start, end] = node->interval;
    if (start <= place && place <= end) found.push_back(node->interval);
    if (start <= place) containing(node->right, place, found);   // otherwise all to the right begin too late
}

int main() {
    auto tree = build({{2, 6}, {5, 11}, {1, 3}, {8, 14}, {10, 16}, {4, 5}});
    vector<Interval> found;
    containing(tree, 12, found);
    for (auto [start, end] : found) cout << start << '-' << end << ' ';   // 8-14 10-16
    cout << '\n';
}
