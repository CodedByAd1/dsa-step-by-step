#include <algorithm>
#include <iostream>
#include <memory>
#include <utility>
#include <vector>
using namespace std;

struct Point { int x, y; };
struct Window { int left, bottom, right, top; };

bool lower(const Point& a, const Point& b) { return a.y < b.y; }

struct Node {
    int first, last;                    // smallest and largest x
    vector<Point> byY;                  // all of its points, sorted by y
    unique_ptr<Node> left, right;
};

// Builds the tree for the points lo to hi - 1, which are sorted by x.
unique_ptr<Node> build(const vector<Point>& byX, int lo, int hi) {
    auto node = make_unique<Node>();
    node->first = byX[lo].x;
    node->last = byX[hi - 1].x;
    if (hi - lo == 1) {
        node->byY = {byX[lo]};
        return node;
    }
    int mid = (lo + hi + 1) / 2;
    node->left = build(byX, lo, mid);
    node->right = build(byX, mid, hi);
    const vector<Point>& a = node->left->byY;                // both are sorted, so they only need merging
    const vector<Point>& b = node->right->byY;
    node->byY.resize(hi - lo);
    merge(a.begin(), a.end(), b.begin(), b.end(), node->byY.begin(), lower);
    return node;
}

// Adds all points in the window to found.
void find(const Node& node, const Window& w, vector<Point>& found) {
    if (node.last < w.left || w.right < node.first) return;  // x is outside for all of them
    if (w.left <= node.first && node.last <= w.right) {      // x is inside for all of them
        auto start = lower_bound(node.byY.begin(), node.byY.end(), Point{0, w.bottom}, lower);
        for (auto p = start; p != node.byY.end() && p->y <= w.top; p++) found.push_back(*p);
        return;
    }
    find(*node.left, w, found);
    find(*node.right, w, found);
}

int main() {
    vector<Point> points = {{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}, {12, 40}, {91, 66}, {44, 91}, {62, 12}};
    sort(points.begin(), points.end(), [](const Point& a, const Point& b) { return a.x < b.x; });
    auto tree = build(points, 0, points.size());
    vector<Point> found;
    find(*tree, {58, 28, 96, 72}, found);
    for (const Point& p : found) cout << p.x << ',' << p.y << ' ';   // 81,35 91,66
    cout << '\n';
}
