#include <algorithm>
#include <iostream>
#include <set>
#include <utility>
#include <vector>
using namespace std;

using Point = pair<long long, long long>;       // x, y
struct Line { Point left, right; };

// Above 0 if p lies above the line, below 0 if it lies below it.
long long over(const Line& s, Point p) {
    auto [x1, y1] = s.left;
    auto [x2, y2] = s.right;
    return (x2 - x1) * (p.second - y1) - (y2 - y1) * (p.first - x1);
}

double heightAt(const Line& s, double x) {
    return s.left.second + (s.right.second - s.left.second) * (x - s.left.first) / (s.right.first - s.left.first);
}

// Lines that do not cross. They may meet at their ends.
class Map {
    vector<Line> lines;
    vector<long long> borders;
    vector<vector<int>> strips;                 // the lines of each strip, from bottom to top

public:
    explicit Map(vector<Line> given) : lines(move(given)) {
        set<long long> xs;
        for (Line& s : lines) {
            if (s.right < s.left) swap(s.left, s.right);
            xs.insert(s.left.first);
            xs.insert(s.right.first);
        }
        borders.assign(xs.begin(), xs.end());
        for (size_t k = 0; k + 1 < borders.size(); k++) {
            vector<int> strip;
            for (int i = 0; i < (int)lines.size(); i++)
                if (lines[i].left.first <= borders[k] && borders[k + 1] <= lines[i].right.first) strip.push_back(i);
            double middle = (borders[k] + borders[k + 1]) / 2.0;
            sort(strip.begin(), strip.end(), [&](int a, int b) { return heightAt(lines[a], middle) < heightAt(lines[b], middle); });
            strips.push_back(strip);
        }
    }

    // The numbers of the lines just below and just above p, or -1 if there is no such line.
    pair<int, int> locate(Point p) const {
        if (p.first < borders.front() || p.first > borders.back()) return {-1, -1};     // outside of the map
        size_t k = upper_bound(borders.begin(), borders.end(), p.first) - borders.begin() - 1;
        const vector<int>& strip = strips[min(k, strips.size() - 1)];
        auto above = partition_point(strip.begin(), strip.end(), [&](int i) { return over(lines[i], p) > 0; });
        if (above != strip.end() && over(lines[*above], p) == 0) return {*above, *above};   // exactly on this line
        return {above == strip.begin() ? -1 : *prev(above), above == strip.end() ? -1 : *above};
    }
};

int main() {
    Point a{8, 30}, b{34, 52}, c{78, 54}, d{94, 28}, e{62, 6}, f{24, 8}, g{46, 30};
    Map city({{a, b}, {b, c}, {c, d}, {d, e}, {e, f}, {f, a}, {f, g}, {g, b}, {g, d}});
    auto [below, above] = city.locate({64, 40});
    cout << below << ' ' << above << '\n';      // 8 1: between the last line and the second one
}
