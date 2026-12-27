#include <algorithm>
#include <cmath>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;

struct Point { double x, y; };
struct Pair { double distance; Point a, b; };

bool lower(Point a, Point b) { return a.y < b.y; }

// Takes the points lo to hi - 1 sorted by x, improves best, and leaves them sorted by y.
void closestIn(vector<Point>& points, vector<Point>& spare, int lo, int hi, Pair& best) {
    if (hi - lo == 1) return;
    int mid = (lo + hi) / 2;
    double border = points[mid].x;
    closestIn(points, spare, lo, mid, best);
    closestIn(points, spare, mid, hi, best);
    // both halves are sorted by y now, so one pass is enough
    merge(points.begin() + lo, points.begin() + mid, points.begin() + mid, points.begin() + hi, spare.begin(), lower);
    copy(spare.begin(), spare.begin() + (hi - lo), points.begin() + lo);

    int count = 0;                          // spare now holds the strip near the border, from bottom to top
    for (int i = lo; i < hi; i++) {
        Point p = points[i];
        if (abs(p.x - border) >= best.distance) continue;
        for (int k = count - 1; k >= 0 && p.y - spare[k].y < best.distance; k--) {
            double d = hypot(p.x - spare[k].x, p.y - spare[k].y);
            if (d < best.distance) best = {d, spare[k], p};
        }
        spare[count++] = p;
    }
}

Pair closestPair(vector<Point> points) {
    sort(points.begin(), points.end(), [](Point a, Point b) { return a.x < b.x; });
    vector<Point> spare(points.size());     // used again and again, so no new lists are made
    Pair best{numeric_limits<double>::infinity(), {}, {}};
    closestIn(points, spare, 0, points.size(), best);
    return best;
}

int main() {
    Pair p = closestPair({{8, 40}, {16, 14}, {28, 50}, {34, 22}, {43, 36}, {54, 12}, {57, 32}, {68, 52}, {74, 20}, {80, 42}});
    cout << p.a.x << ',' << p.a.y << ' ' << p.b.x << ',' << p.b.y << ' ' << round(p.distance * 10) / 10 << '\n';     // 57,32 43,36 14.6
}
