#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Point { long long x, y; };

// Above 0 if c lies left of the line from a to b, below 0 if it lies right of it.
long long turn(Point a, Point b, Point c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

bool onSide(Point a, Point b, Point p) {
    return turn(a, b, p) == 0 && min(a.x, b.x) <= p.x && p.x <= max(a.x, b.x) && min(a.y, b.y) <= p.y && p.y <= max(a.y, b.y);
}

// Is p inside the shape? The border counts as inside.
bool isInside(const vector<Point>& corners, Point p) {
    bool inside = false;
    Point a = corners.back();
    for (Point b : corners) {                               // the side from a to b
        if (onSide(a, b, p)) return true;
        if ((a.y > p.y) != (b.y > p.y)) {                   // one end above p, one end not
            bool goesUp = b.y > a.y;
            if ((turn(a, b, p) > 0) == goesUp) inside = !inside;    // the side is on the right of p
        }
        a = b;
    }
    return inside;
}

int main() {
    vector<Point> corners = {{10, 8}, {40, 20}, {56, 6}, {92, 24}, {74, 32}, {86, 54}, {58, 40}, {40, 55}, {30, 36}, {8, 46}};
    cout << boolalpha << isInside(corners, {34, 28}) << '\n';   // true
    cout << isInside(corners, {20, 50}) << '\n';                // false
}
