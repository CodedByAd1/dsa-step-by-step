#include <algorithm>
#include <iostream>
using namespace std;

struct Point { long long x, y; };

// 1 if c lies left of the line from a to b, -1 if it lies right of it, 0 if it lies on it.
int side(Point a, Point b, Point c) {
    long long n = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    return (n > 0) - (n < 0);
}

// For a point p on the endless line through a and b: is it between them?
bool between(Point a, Point b, Point p) {
    return min(a.x, b.x) <= p.x && p.x <= max(a.x, b.x) && min(a.y, b.y) <= p.y && p.y <= max(a.y, b.y);
}

// Do the lines a-b and c-d share a point?
bool intersect(Point a, Point b, Point c, Point d) {
    int cSide = side(a, b, c), dSide = side(a, b, d);
    int aSide = side(c, d, a), bSide = side(c, d, b);
    if (cSide * dSide < 0 && aSide * bSide < 0) return true;    // different sides, both times
    return (cSide == 0 && between(a, b, c))                     // an end lies on the other line
        || (dSide == 0 && between(a, b, d))
        || (aSide == 0 && between(c, d, a))
        || (bSide == 0 && between(c, d, b));
}

int main() {
    cout << boolalpha;
    cout << intersect({14, 12}, {84, 48}, {24, 50}, {70, 10}) << '\n';    // true
    cout << intersect({10, 10}, {40, 25}, {60, 35}, {90, 50}) << '\n';    // false: on one line, but apart
}
