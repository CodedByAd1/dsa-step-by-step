#include <algorithm>
#include <iostream>
#include <iterator>
#include <set>
#include <tuple>
#include <utility>
#include <vector>
using namespace std;

using Point = pair<long long, long long>;       // x, y
struct Line { Point left, right; };

// 1 if c lies left of the way from a to b, -1 if it lies right of it, 0 if it lies on it.
int side(Point a, Point b, Point c) {
    long long n = (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first);
    return (n > 0) - (n < 0);
}

bool on(const Line& s, Point p) {
    auto [low, high] = minmax(s.left.second, s.right.second);
    return side(s.left, s.right, p) == 0 && s.left.first <= p.first && p.first <= s.right.first && low <= p.second && p.second <= high;
}

// Do two lines share a point?
bool meet(const Line& s, const Line& t) {
    if (side(s.left, s.right, t.left) * side(s.left, s.right, t.right) < 0
        && side(t.left, t.right, s.left) * side(t.left, t.right, s.right) < 0) return true;
    return on(s, t.left) || on(s, t.right) || on(t, s.left) || on(t, s.right);
}

// Above 0 if p lies above the line.
long long heightOver(const Line& s, Point p) {
    return s.left.first == s.right.first ? p.second - s.left.second : side(s.left, s.right, p);
}

// Returns the numbers of two lines that meet, or -1, -1.
pair<int, int> findAnyCrossing(vector<Line> lines) {
    for (Line& s : lines) if (s.right < s.left) swap(s.left, s.right);      // each from left to right
    vector<tuple<long long, int, long long, int>> stops;                    // x, begins or ends, y, line
    for (int i = 0; i < (int)lines.size(); i++) {
        stops.push_back({lines[i].left.first, 0, lines[i].left.second, i}); // 0: begins. At the same x, this comes first
        stops.push_back({lines[i].right.first, 1, lines[i].right.second, i});
    }
    sort(stops.begin(), stops.end());

    // Is line a below line b? Compare where the later one of them begins.
    auto below = [&](int a, int b) {
        if (a == b) return false;
        bool aLater = make_pair(lines[a].left, a) > make_pair(lines[b].left, b);
        long long h = aLater ? -heightOver(lines[b], lines[a].left) : heightOver(lines[a], lines[b].left);
        return h ? h > 0 : a < b;
    };
    set<int, decltype(below)> active(below);                                // lines under the sweep line
    vector<set<int, decltype(below)>::iterator> place(lines.size());
    for (auto [x, ends, y, i] : stops) {
        if (!ends) place[i] = active.insert(i).first;
        auto here = place[i], above = next(here);
        bool hasAbove = above != active.end(), hasBelow = here != active.begin();
        if (ends) {
            if (hasAbove && hasBelow && meet(lines[*prev(here)], lines[*above])) return {*prev(here), *above};
            active.erase(here);
        } else {
            if (hasBelow && meet(lines[i], lines[*prev(here)])) return {i, *prev(here)};
            if (hasAbove && meet(lines[i], lines[*above])) return {i, *above};
        }
    }
    return {-1, -1};
}

int main() {
    vector<Line> lines = {{{6, 46}, {44, 52}}, {{14, 12}, {50, 24}}, {{22, 34}, {62, 38}}, {{34, 6}, {76, 12}}, {{56, 22}, {90, 50}}, {{66, 48}, {94, 26}}};
    auto [a, b] = findAnyCrossing(lines);
    cout << a << ' ' << b << '\n';      // 5 4: the last two lines meet
}
