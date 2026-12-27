#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
using namespace std;

struct Point { double x, y; };
using Cell = vector<Point>;             // the corners of an area

double dist(Point a, Point b) { return hypot(a.x - b.x, a.y - b.y); }

// Keeps the part of the cell that is nearer to p than to q.
Cell cutOff(const Cell& cell, Point p, Point q) {
    Point middle{(p.x + q.x) / 2, (p.y + q.y) / 2};
    // above 0 if c is nearer to q
    auto beyond = [&](Point c) { return (c.x - middle.x) * (q.x - p.x) + (c.y - middle.y) * (q.y - p.y); };
    Cell kept;
    for (size_t i = 0; i < cell.size(); i++) {
        Point a = cell[i], b = cell[(i + 1) % cell.size()];
        double s = beyond(a), t = beyond(b);
        if (s <= 0) kept.push_back(a);
        if (s * t < 0) {                // the middle line crosses this side
            double part = s / (s - t);
            kept.push_back({a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part});
        }
    }
    return kept;
}

// The area of each point, on a map of this size.
vector<Cell> voronoi(const vector<Point>& points, double width, double height) {
    vector<Cell> cells;
    for (Point p : points) {
        Cell cell = {{0, 0}, {width, 0}, {width, height}, {0, height}};
        vector<Point> others = points;
        sort(others.begin(), others.end(), [&](Point a, Point b) { return dist(p, a) < dist(p, b); });
        for (size_t i = 1; i < others.size(); i++) {        // others[0] is p itself
            double reach = 0;
            for (Point corner : cell) reach = max(reach, dist(p, corner));
            if (dist(p, others[i]) / 2 >= reach) break;     // too far away to cut off anything
            cell = cutOff(cell, p, others[i]);
        }
        cells.push_back(cell);
    }
    return cells;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    vector<Cell> cells = voronoi(points, 100, 60);
    for (Point corner : cells[0]) printf("%.1f %.1f\n", corner.x, corner.y);     // the area of the first point
}
