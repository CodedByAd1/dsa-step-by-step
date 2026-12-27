#include <algorithm>
#include <cmath>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

struct Point { double x, y; };
struct Pair { double distance; Point a, b; };

// Keeps the closer one of the best pair and the pair a, b.
void measure(Point a, Point b, Pair& best) {
    double d = hypot(a.x - b.x, a.y - b.y);
    if (d < best.distance) best = {d, a, b};
}

// The closest pair of the points lo to hi - 1, which are sorted by x.
Pair closestIn(const vector<Point>& points, int lo, int hi) {
    Pair best{numeric_limits<double>::infinity(), {}, {}};
    if (hi - lo <= 3) {
        for (int i = lo; i < hi; i++) for (int j = i + 1; j < hi; j++) measure(points[i], points[j], best);
        return best;
    }
    int mid = (lo + hi) / 2;
    double border = points[mid].x;
    Pair left = closestIn(points, lo, mid), right = closestIn(points, mid, hi);
    best = left.distance < right.distance ? left : right;

    // A closer pair needs one point on each side, both near the border.
    vector<Point> strip;
    for (int i = lo; i < hi; i++) if (abs(points[i].x - border) < best.distance) strip.push_back(points[i]);
    sort(strip.begin(), strip.end(), [](Point a, Point b) { return a.y < b.y; });       // from bottom to top
    for (size_t i = 0; i < strip.size(); i++)
        for (size_t j = i + 1; j < strip.size() && strip[j].y - strip[i].y < best.distance; j++) measure(strip[i], strip[j], best);
    return best;
}

Pair closestPair(vector<Point> points) {
    sort(points.begin(), points.end(), [](Point a, Point b) { return a.x < b.x; });
    return closestIn(points, 0, points.size());
}

int main() {
    Pair p = closestPair({{8, 40}, {16, 14}, {28, 50}, {34, 22}, {43, 36}, {54, 12}, {57, 32}, {68, 52}, {74, 20}, {80, 42}});
    cout << p.a.x << ',' << p.a.y << ' ' << p.b.x << ',' << p.b.y << ' ' << round(p.distance * 10) / 10 << '\n';     // 43,36 57,32 14.6
}
