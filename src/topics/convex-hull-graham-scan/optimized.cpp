#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Point { long long x, y; };

// Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on.
long long turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// The corners of the hull, going around to the left.
vector<Point> convexHull(vector<Point> points) {
    if (points.size() < 2) return points;
    sort(points.begin(), points.end(), [](Point a, Point b) { return a.x != b.x ? a.x < b.x : a.y < b.y; });    // no angles needed
    vector<Point> hull;
    for (int round = 0; round < 2; round++) {           // first the lower half, then the upper one
        size_t first = hull.size();
        for (Point p : points) {
            while (hull.size() > first + 1 && turn(hull[hull.size() - 2], hull.back(), p) <= 0) hull.pop_back();
            hull.push_back(p);
        }
        hull.pop_back();                                // the other half begins with this point
        reverse(points.begin(), points.end());
    }
    return hull;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    for (Point p : convexHull(points)) cout << p.x << ',' << p.y << ' ';    // 12,14 70,8 90,34 76,54 30,50
    cout << '\n';
}
