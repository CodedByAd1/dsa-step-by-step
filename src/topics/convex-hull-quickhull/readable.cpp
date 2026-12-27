#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

using Point = pair<long long, long long>;       // x, y

// How far c lies left of the line from a to b, times the length of the line.
long long turn(Point a, Point b, Point c) {
    return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first);
}

// The points on the left of the line from a to b.
vector<Point> outside(Point a, Point b, const vector<Point>& points) {
    vector<Point> found;
    for (Point p : points) if (turn(a, b, p) > 0) found.push_back(p);
    return found;
}

// Adds the corners between a and b. All points lie left of the line from a to b.
void addCorners(Point a, Point b, const vector<Point>& points, vector<Point>& hull) {
    if (points.empty()) return;
    // at the same distance, any end of the row will do
    Point far = *max_element(points.begin(), points.end(), [&](Point p, Point q) { return make_pair(turn(a, b, p), p) < make_pair(turn(a, b, q), q); });
    addCorners(a, far, outside(a, far, points), hull);      // points in the triangle a, far, b are in neither list
    hull.push_back(far);
    addCorners(far, b, outside(far, b, points), hull);
}

// The corners of the hull, going around to the right.
vector<Point> convexHull(const vector<Point>& points) {
    auto [left, right] = minmax_element(points.begin(), points.end());
    vector<Point> hull = {*left};
    if (*left == *right) return hull;
    addCorners(*left, *right, outside(*left, *right, points), hull);
    hull.push_back(*right);
    addCorners(*right, *left, outside(*right, *left, points), hull);
    return hull;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    for (auto [x, y] : convexHull(points)) cout << x << ',' << y << ' ';    // 12,14 30,50 76,54 90,34 70,8
    cout << '\n';
}
