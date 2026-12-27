#include <iostream>
#include <vector>
using namespace std;

struct Point { long long x, y; };

// Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on.
long long turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

long long distance2(Point a, Point b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }

// The corners of the hull, going around to the left. All points must be different.
vector<Point> convexHull(const vector<Point>& points) {
    size_t start = 0;                               // the leftmost point
    for (size_t i = 1; i < points.size(); i++)
        if (points[i].x < points[start].x || (points[i].x == points[start].x && points[i].y < points[start].y)) start = i;

    vector<Point> hull;
    size_t here = start;
    do {
        hull.push_back(points[here]);
        size_t best = here;
        for (size_t i = 0; i < points.size(); i++) {
            if (i == here) continue;
            long long t = best == here ? -1 : turn(points[here], points[best], points[i]);
            // it lies right of the string, or on it but farther away
            if (t < 0 || (t == 0 && distance2(points[here], points[i]) > distance2(points[here], points[best]))) best = i;
        }
        here = best;
    } while (here != start);                        // back at the first corner
    return hull;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    for (Point p : convexHull(points)) cout << p.x << ',' << p.y << ' ';    // 12,14 70,8 90,34 76,54 30,50
    cout << '\n';
}
