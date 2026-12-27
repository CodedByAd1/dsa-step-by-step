#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Point { long long x, y; };

// Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on.
long long turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

long long distance2(Point a, Point b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }

// The corners of the hull, going around to the left.
vector<Point> convexHull(vector<Point> points) {
    auto lowest = min_element(points.begin(), points.end(), [](Point a, Point b) { return a.y != b.y ? a.y < b.y : a.x < b.x; });
    swap(points[0], *lowest);
    Point start = points[0];
    sort(points.begin() + 1, points.end(), [&](Point a, Point b) {
        long long t = turn(start, a, b);
        return t ? t > 0 : distance2(start, a) < distance2(start, b);       // same angle: the nearer one first
    });
    vector<Point> stack;
    for (Point p : points) {
        while (stack.size() > 1 && turn(stack[stack.size() - 2], stack.back(), p) <= 0)
            stack.pop_back();                                               // no left turn, so this is not a corner
        stack.push_back(p);
    }
    return stack;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    for (Point p : convexHull(points)) cout << p.x << ',' << p.y << ' ';    // 70,8 90,34 76,54 30,50 12,14
    cout << '\n';
}
