#include <algorithm>
#include <array>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

const int K = 2;                         // number of coordinates
using Point = array<double, K>;

// The tree lives inside the array itself: the middle of every part is its root.
// nth_element finds that middle without sorting, so building is O(n log n).
void build(vector<Point>& p, int low, int high, int axis = 0) {
    if (high - low < 2) return;
    int mid = low + (high - low) / 2;
    nth_element(p.begin() + low, p.begin() + mid, p.begin() + high,
                [axis](const Point& a, const Point& b) { return a[axis] < b[axis]; });
    int next = (axis + 1) % K;
    build(p, low, mid, next);
    build(p, mid + 1, high, next);
}

// Compares squared distances, so no square root is needed.
void nearest(const vector<Point>& p, int low, int high, int axis,
             const Point& target, int& best, double& bestSquared) {
    if (low >= high) return;
    int mid = low + (high - low) / 2;
    double squared = 0;
    for (int k = 0; k < K; k++) {
        double d = p[mid][k] - target[k];
        squared += d * d;
    }
    if (squared < bestSquared) {
        bestSquared = squared;
        best = mid;
    }
    double gap = target[axis] - p[mid][axis];
    int next = (axis + 1) % K;
    if (gap < 0) {
        nearest(p, low, mid, next, target, best, bestSquared);
        if (gap * gap < bestSquared) nearest(p, mid + 1, high, next, target, best, bestSquared);
    } else {
        nearest(p, mid + 1, high, next, target, best, bestSquared);
        if (gap * gap < bestSquared) nearest(p, low, mid, next, target, best, bestSquared);
    }
}

int main() {
    vector<Point> points = {{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}};
    build(points, 0, (int)points.size());
    int best = -1;
    double bestSquared = numeric_limits<double>::infinity();
    nearest(points, 0, (int)points.size(), 0, {75, 40}, best, bestSquared);
    cout << points[best][0] << ' ' << points[best][1] << '\n';   // 81 35
}
