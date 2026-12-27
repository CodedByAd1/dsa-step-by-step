#include <cstdlib>
#include <iostream>
#include <string>
using namespace std;

struct Point { long long x, y; };

// Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on.
long long turn(Point a, Point b, Point c) {
    long long ux = b.x - a.x, uy = b.y - a.y;       // the way from a to b
    long long vx = c.x - a.x, vy = c.y - a.y;       // the way from a to c
    return ux * vy - uy * vx;
}

string direction(Point a, Point b, Point c) {
    long long n = turn(a, b, c);
    if (n > 0) return "left";
    if (n < 0) return "right";
    return "straight on";
}

int main() {
    Point a{16, 14}, b{56, 24}, c{80, 52};
    cout << direction(a, b, c) << '\n';             // left
    cout << llabs(turn(a, b, c)) / 2.0 << '\n';     // 440, the area of the triangle
}
