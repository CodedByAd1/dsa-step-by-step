// Expects free lines: none upright, none that only touch, and no three through one point.
#include <algorithm>
#include <cstdio>
#include <functional>
#include <queue>
#include <set>
#include <utility>
#include <vector>
using namespace std;

using Point = pair<double, double>;             // x, y
struct Line { Point left, right; };
struct Crossing { Point at; int a, b; };

// Above 0 if c lies left of the way from a to b, below 0 if it lies right of it.
double turn(Point a, Point b, Point c) {
    return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first);
}

bool cross(const Line& s, const Line& t) {
    return turn(s.left, s.right, t.left) * turn(s.left, s.right, t.right) < 0
        && turn(t.left, t.right, s.left) * turn(t.left, t.right, s.right) < 0;
}

Point crossing(const Line& s, const Line& t) {
    double from = turn(t.left, t.right, s.left), to = turn(t.left, t.right, s.right);
    double part = from / (from - to);           // how much of the way along s
    return {s.left.first + (s.right.first - s.left.first) * part, s.left.second + (s.right.second - s.left.second) * part};
}

enum What { begins, crosses, ends };
struct Stop {
    double x;
    What what;
    int a, b;
    bool operator>(const Stop& other) const { return x > other.x; }
};

// All crossings, from left to right.
vector<Crossing> findAllCrossings(vector<Line> lines) {
    priority_queue<Stop, vector<Stop>, greater<Stop>> stops;
    for (int i = 0; i < (int)lines.size(); i++) {
        Line& s = lines[i];
        if (s.right < s.left) swap(s.left, s.right);                // each from left to right
        stops.push({s.left.first, begins, i, i});
        stops.push({s.right.first, ends, i, i});
    }
    vector<int> active;                                             // lines from bottom to top
    set<pair<int, int>> checked;
    vector<Crossing> found;

    // Checks the lines at the places k and k + 1. A crossing becomes a stop.
    auto check = [&](int k) {
        if (k < 0 || k + 1 >= (int)active.size()) return;
        pair<int, int> two = minmax({active[k], active[k + 1]});
        if (!checked.insert(two).second) return;                    // these two were checked before
        const Line &s = lines[two.first], &t = lines[two.second];
        if (cross(s, t)) stops.push({crossing(s, t).first, crosses, two.first, two.second});
    };
    auto placeOf = [&](int i) { return int(find(active.begin(), active.end(), i) - active.begin()); };

    while (!stops.empty()) {
        auto [x, what, a, b] = stops.top();
        stops.pop();
        if (what == begins) {
            Point start = lines[a].left;
            auto spot = partition_point(active.begin(), active.end(), [&](int i) { return turn(lines[i].left, lines[i].right, start) > 0; });
            int k = spot - active.begin();
            active.insert(spot, a);
            check(k - 1);
            check(k);
        } else if (what == ends) {
            int k = placeOf(a);
            active.erase(active.begin() + k);
            check(k - 1);
        } else {
            found.push_back({crossing(lines[a], lines[b]), a, b});
            int k = min(placeOf(a), placeOf(b));
            swap(active[k], active[k + 1]);                         // they change places
            check(k - 1);
            check(k + 1);
        }
    }
    return found;
}

int main() {
    vector<Line> lines = {{{6, 12}, {70, 46}}, {{12, 50}, {56, 14}}, {{26, 6}, {92, 20}}, {{48, 52}, {88, 30}}, {{62, 10}, {94, 44}}};
    for (const Crossing& c : findAllCrossings(lines)) printf("%c%c: %.1f %.1f\n", 'A' + c.a, 'A' + c.b, c.at.first, c.at.second);   // AB: 37.8 28.9 and three more
}
