#include <algorithm>
#include <array>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

using Point = array<int, 2>;            // x, y
struct Box { Point low, high; };

// The points lo to hi - 1 are one part. Its middle point cuts it: by x on this level, by y on the next.
void build(vector<Point>& points, int lo, int hi, int axis = 0) {
    if (hi - lo < 2) return;
    int mid = (lo + hi) / 2;
    nth_element(points.begin() + lo, points.begin() + mid, points.begin() + hi, [axis](const Point& a, const Point& b) { return a[axis] < b[axis]; });
    build(points, lo, mid, 1 - axis);
    build(points, mid + 1, hi, 1 - axis);
}

bool touches(const Box& a, const Box& b) {
    return a.low[0] <= b.high[0] && b.low[0] <= a.high[0] && a.low[1] <= b.high[1] && b.low[1] <= a.high[1];
}
bool contains(const Box& a, const Box& b) {
    return a.low[0] <= b.low[0] && b.high[0] <= a.high[0] && a.low[1] <= b.low[1] && b.high[1] <= a.high[1];
}

// Adds all points in the window to found.
void find(const vector<Point>& points, int lo, int hi, const Box& window, const Box& part, int axis, vector<Point>& found) {
    if (lo == hi || !touches(window, part)) return;                         // the window does not reach this part
    if (contains(window, part)) {                                           // the part lies completely in the window
        found.insert(found.end(), points.begin() + lo, points.begin() + hi);
        return;
    }
    int mid = (lo + hi) / 2;
    const Point& p = points[mid];
    if (contains(window, {p, p})) found.push_back(p);
    Box left = part, right = part;
    left.high[axis] = right.low[axis] = p[axis];
    find(points, lo, mid, window, left, 1 - axis, found);
    find(points, mid + 1, hi, window, right, 1 - axis, found);
}

int main() {
    vector<Point> points = {{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}, {12, 40}, {91, 66}, {44, 91}, {62, 12}};
    build(points, 0, points.size());
    Box window{{58, 28}, {96, 72}}, everywhere{{INT_MIN, INT_MIN}, {INT_MAX, INT_MAX}};
    vector<Point> found;
    find(points, 0, points.size(), window, everywhere, 0, found);
    sort(found.begin(), found.end());
    for (const Point& p : found) cout << p[0] << ',' << p[1] << ' ';        // 81,35 91,66
    cout << '\n';
}
