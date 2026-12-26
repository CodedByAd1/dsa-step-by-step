#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

using Point = vector<double>;

struct Node {
    Point point;
    int axis;                            // 0 splits by x, 1 by y, 2 by z
    Node* left;
    Node* right;
};

double distanceBetween(const Point& a, const Point& b) {
    double sum = 0;
    for (size_t k = 0; k < a.size(); k++) sum += (a[k] - b[k]) * (a[k] - b[k]);
    return sqrt(sum);
}

// Splits the points in half by x, then y, then x again.
Node* build(vector<Point> points, int depth = 0) {
    if (points.empty()) return nullptr;
    int axis = depth % (int)points[0].size();
    sort(points.begin(), points.end(),
         [axis](const Point& a, const Point& b) { return a[axis] < b[axis]; });
    auto mid = points.begin() + points.size() / 2;
    return new Node{
        *mid,
        axis,
        build(vector<Point>(points.begin(), mid), depth + 1),
        build(vector<Point>(mid + 1, points.end()), depth + 1),
    };
}

// After the call, best is the node closest to target.
void nearest(Node* node, const Point& target, Node*& best) {
    if (!node) return;
    if (!best || distanceBetween(node->point, target) <
                 distanceBetween(best->point, target)) {
        best = node;
    }
    double gap = target[node->axis] - node->point[node->axis];
    Node* near = gap < 0 ? node->left : node->right;
    Node* far = gap < 0 ? node->right : node->left;

    nearest(near, target, best);
    if (abs(gap) < distanceBetween(best->point, target)) {
        nearest(far, target, best);      // the other side could be closer
    }
}

int main() {
    Node* root = build({{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}});
    Node* best = nullptr;
    nearest(root, {75, 40}, best);
    cout << best->point[0] << ' ' << best->point[1] << '\n';   // 81 35
}
