// Overlays two shapes. Expects that no corner of one lies exactly on a side of the other.
#include <algorithm>
#include <cmath>
#include <iostream>
#include <set>
#include <utility>
#include <vector>
using namespace std;

struct Point { double x, y; };
using Shape = vector<Point>;
struct Region { Shape outline; bool inFirst, inSecond; };

double turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// Above 0 if the corners go around to the left.
double area(const Shape& s) {
    double sum = 0;
    for (size_t i = 0; i < s.size(); i++) {
        Point a = s[i], b = s[(i + 1) % s.size()];
        sum += a.x * b.y - b.x * a.y;
    }
    return sum / 2;
}

bool isInside(const Shape& s, Point p) {
    bool inside = false;
    for (size_t i = 0; i < s.size(); i++) {
        Point a = s[i], b = s[(i + 1) % s.size()];
        if ((a.y > p.y) != (b.y > p.y) && (turn(a, b, p) > 0) == (b.y > a.y)) inside = !inside;
    }
    return inside;
}

// All regions that belong to a shape. If one shape lies inside the other, it is also a hole in the outer region.
vector<Region> overlay(Shape first, Shape second) {
    if (area(first) < 0) reverse(first.begin(), first.end());               // both go around to the left
    if (area(second) < 0) reverse(second.begin(), second.end());
    int n = first.size(), m = second.size();
    vector<Point> points = first;
    points.insert(points.end(), second.begin(), second.end());
    auto next = [&](int i) { return i < n ? (i + 1) % n : n + (i - n + 1) % m; };      // side i goes from i to next(i)

    vector<vector<int>> cuts(n + m);                                        // crossings on each side
    for (int i = 0; i < n; i++) for (int j = n; j < n + m; j++) {
        Point a = points[i], b = points[next(i)], c = points[j], d = points[next(j)];
        if (turn(a, b, c) * turn(a, b, d) >= 0 || turn(c, d, a) * turn(c, d, b) >= 0) continue;
        double part = turn(c, d, a) / (turn(c, d, a) - turn(c, d, b));
        cuts[i].push_back(points.size());
        cuts[j].push_back(points.size());
        points.push_back({a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part});
    }

    set<pair<int, int>> pieces[2];
    vector<vector<int>> neighbours(points.size());
    for (int i = 0; i < n + m; i++) {
        auto far = [&](int p) { return hypot(points[p].x - points[i].x, points[p].y - points[i].y); };
        sort(cuts[i].begin(), cuts[i].end(), [&](int p, int q) { return far(p) < far(q); });
        cuts[i].push_back(next(i));
        int a = i;
        for (int b : cuts[i]) {
            pieces[i >= n].insert({a, b});
            neighbours[a].push_back(b);
            neighbours[b].push_back(a);
            a = b;
        }
    }
    for (size_t p = 0; p < points.size(); p++) {
        auto angle = [&](int q) { return atan2(points[q].y - points[p].y, points[q].x - points[p].x); };
        sort(neighbours[p].begin(), neighbours[p].end(), [&](int q, int r) { return angle(q) < angle(r); });
    }

    vector<Region> regions;
    set<pair<int, int>> used;
    for (int p = 0; p < (int)points.size(); p++) for (int q : neighbours[p]) {
        vector<int> way;                                                    // walk around one region
        for (int a = p, b = q; used.insert({a, b}).second;) {
            way.push_back(a);
            const vector<int>& around = neighbours[b];
            int k = find(around.begin(), around.end(), a) - around.begin();
            a = b;
            b = around[(k + around.size() - 1) % around.size()];            // the sharpest left turn
        }
        Shape outline;
        for (int i : way) outline.push_back(points[i]);
        if (area(outline) <= 0) continue;                                   // walked before, or around the outside

        auto belongsTo = [&](int k) {
            for (size_t i = 0; i < way.size(); i++) {
                int a = way[i], b = way[(i + 1) % way.size()];
                if (pieces[k].count({a, b})) return true;                   // the shape lies on the left, as we do
                if (pieces[k].count({b, a})) return false;
            }
            return isInside(k ? second : first, outline[0]);
        };
        bool one = belongsTo(0), two = belongsTo(1);
        if (one || two) regions.push_back({outline, one, two});
    }
    return regions;
}

int main() {
    Shape field = {{10, 12}, {60, 8}, {66, 34}, {44, 52}, {14, 46}};
    Shape flood = {{30, 26}, {90, 16}, {92, 48}, {54, 56}, {50, 36}};
    for (const Region& r : overlay(field, flood))
        if (r.inFirst && r.inSecond) cout << "flooded field: " << round(area(r.outline)) << '\n';     // 408
}
