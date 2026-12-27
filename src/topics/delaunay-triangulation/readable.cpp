// Bowyer-Watson. The points must be different, and not all on one line.
#include <algorithm>
#include <array>
#include <iostream>
#include <set>
#include <utility>
#include <vector>
using namespace std;

struct Point { long long x, y; };
using Triangle = array<int, 3>;         // the numbers of three points, going around to the left
const int FAR_AWAY = -1;                // a point endlessly far away. A triangle with it is a side of the border

// Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on.
long long turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// Does p lie inside the circle through a, b and c? Exact for coordinates up to about 10000.
bool inCircle(Point a, Point b, Point c, Point p) {
    for (Point* q : {&a, &b, &c}) *q = {q->x - p.x, q->y - p.y};
    auto square = [](Point q) { return q.x * q.x + q.y * q.y; };
    return square(a) * (b.x * c.y - b.y * c.x) - square(b) * (a.x * c.y - a.y * c.x) + square(c) * (a.x * b.y - a.y * b.x) > 0;
}

bool breaksRule(const vector<Point>& points, const Triangle& t, Point p) {
    Point a = points[t[0]], b = points[t[1]];
    if (t[2] != FAR_AWAY) return inCircle(a, b, points[t[2]], p);
    long long side = turn(a, b, p);     // a border side: can p see it from outside?
    bool between = (p.x - a.x) * (p.x - b.x) + (p.y - a.y) * (p.y - b.y) < 0;
    return side > 0 || (side == 0 && between);
}

vector<Triangle> triangulate(const vector<Point>& points) {
    int a = 0, b = 1, c = 2;
    while (turn(points[a], points[b], points[c]) == 0) c++;
    if (turn(points[a], points[b], points[c]) < 0) swap(a, b);
    vector<Triangle> triangles = {{a, b, c}, {b, a, FAR_AWAY}, {c, b, FAR_AWAY}, {a, c, FAR_AWAY}};

    for (int i = 2; i < (int)points.size(); i++) {
        if (i == c) continue;
        auto fine = [&](const Triangle& t) { return !breaksRule(points, t, points[i]); };
        auto broken = stable_partition(triangles.begin(), triangles.end(), fine);
        set<pair<int, int>> sides;
        for (auto t = broken; t != triangles.end(); t++)
            for (int k = 0; k < 3; k++) sides.insert({(*t)[k], (*t)[(k + 1) % 3]});
        triangles.erase(broken, triangles.end());
        for (auto [x, y] : sides) {
            if (sides.count({y, x})) continue;      // between two broken triangles, so not at the rim of the hole
            if (x == FAR_AWAY) triangles.push_back({y, i, FAR_AWAY});
            else if (y == FAR_AWAY) triangles.push_back({i, x, FAR_AWAY});
            else triangles.push_back({x, y, i});
        }
    }
    auto real = [](const Triangle& t) { return t[2] != FAR_AWAY; };
    triangles.erase(stable_partition(triangles.begin(), triangles.end(), real), triangles.end());
    return triangles;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    cout << triangulate(points).size() << '\n';     // 11
}
