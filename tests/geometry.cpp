// Runs the programs about geometry in C++ on random inputs, and checks them against simple methods.
#include <algorithm>
#include <array>
#include <climits>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <iterator>
#include <limits>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

#define main demo
namespace orient {
#include "../src/topics/orientation-and-turning-direction/readable.cpp"
}
namespace two {
#include "../src/topics/do-two-segments-intersect/readable.cpp"
}
namespace any1 {
#include "../src/topics/any-intersection-shamos-hoey-sweep/readable.cpp"
}
namespace all1 {
#include "../src/topics/all-intersections-bentley-ottmann-sweep/readable.cpp"
}
namespace over1 {
#include "../src/topics/map-overlay/readable.cpp"
}
namespace vor {
#include "../src/topics/voronoi-diagram/readable.cpp"
}
namespace del {
#include "../src/topics/delaunay-triangulation/readable.cpp"
}
namespace rng {
#include "../src/topics/orthogonal-range-searching/readable.cpp"
}
namespace place {
#include "../src/topics/point-location/readable.cpp"
}
namespace pip {
#include "../src/topics/point-in-polygon/readable.cpp"
}
namespace graham1 {
#include "../src/topics/convex-hull-graham-scan/readable.cpp"
}
namespace graham2 {
#include "../src/topics/convex-hull-graham-scan/optimized.cpp"
}
namespace jarvis {
#include "../src/topics/convex-hull-jarvis-march/readable.cpp"
}
namespace quick {
#include "../src/topics/convex-hull-quickhull/readable.cpp"
}
namespace pair1 {
#include "../src/topics/closest-pair-of-points/readable.cpp"
}
namespace pair2 {
#include "../src/topics/closest-pair-of-points/optimized.cpp"
}
#undef main

using Spot = std::pair<long long, long long>;
using Two = std::pair<Spot, Spot>;
std::mt19937 rnd(5);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }

#define CHECK(ok) \
    if (!(ok)) { \
        std::cout << "wrong in line " << __LINE__ << '\n'; \
        std::exit(1); \
    }

// Different points. On a coarse grid, many of them lie on one line.
std::vector<Spot> cloud(int least, int most) {
    int step = pick(0, 1) ? 1 : 20, n = pick(least, most);
    std::set<Spot> seen;
    while ((int)seen.size() < n) seen.insert({pick(0, 100 / step) * step, pick(0, 60 / step) * step});
    std::vector<Spot> out(seen.begin(), seen.end());
    std::shuffle(out.begin(), out.end(), rnd);
    return out;
}
Two line() {
    auto p = cloud(2, 2);
    return {p[0], p[1]};
}
long long turn(Spot a, Spot b, Spot c) { return (b.first - a.first) * (c.second - a.second) - (b.second - a.second) * (c.first - a.first); }
double apart(Spot a, Spot b) { return std::hypot(a.first - b.first, a.second - b.second); }
bool on(Two s, Spot p) { return std::abs(apart(s.first, p) + apart(p, s.second) - apart(s.first, s.second)) < 1e-9; }

// Do two lines meet? With fractions of the way along each, unlike the programs.
bool meet(Two s, Two t) {
    auto way = [](Spot a, Spot b) { return Spot{b.first - a.first, b.second - a.second}; };
    auto cross = [](Spot a, Spot b) { return a.first * b.second - a.second * b.first; };
    Spot u = way(s.first, s.second), v = way(t.first, t.second), w = way(s.first, t.first);
    long long n = cross(u, v), p = cross(w, v), q = cross(w, u);
    if (n < 0) n = -n, p = -p, q = -q;
    if (n) return 0 <= p && p <= n && 0 <= q && q <= n;
    return on(s, t.first) || on(s, t.second) || on(t, s.first) || on(t, s.second);
}
template <class P> std::vector<P> as(const std::vector<Spot>& from) {
    std::vector<P> to;
    for (auto [x, y] : from) to.push_back({static_cast<decltype(P::x)>(x), static_cast<decltype(P::y)>(y)});
    return to;
}
template <class P> std::vector<Spot> back(const std::vector<P>& from) {
    std::vector<Spot> to;
    for (const P& p : from) to.push_back({(long long)p.x, (long long)p.y});
    return to;
}
std::vector<Two> sides(const std::vector<Spot>& c) {
    std::vector<Two> out;
    for (size_t i = 0; i < c.size(); i++) out.push_back({c[i], c[(i + 1) % c.size()]});
    return out;
}
std::vector<Spot> outline(int most) {
    for (;;) {
        auto c = cloud(3, most);
        auto s = sides(c);
        bool ok = true;
        for (size_t i = 0; i < s.size(); i++) for (size_t j = i + 1; j < s.size(); j++) {
            bool after = j == i + 1, before = i == 0 && j == s.size() - 1;
            if (!after && !before) ok = ok && !meet(s[i], s[j]);
            else if (after) ok = ok && !on(s[i], s[j].second) && !on(s[j], s[i].first);
            else ok = ok && !on(s[j], s[i].second) && !on(s[i], s[j].first);
        }
        if (ok) return c;
    }
}

void lines() {
    for (int round = 0; round < 3000; round++) {
        Two s{{pick(0, 5), pick(0, 5)}, {pick(0, 5), pick(0, 5)}}, t{{pick(0, 5), pick(0, 5)}, {pick(0, 5), pick(0, 5)}};
        if (s.first == s.second || t.first == t.second) continue;
        auto p = as<two::Point>({s.first, s.second, t.first, t.second});
        CHECK(two::intersect(p[0], p[1], p[2], p[3]) == meet(s, t));
        long long n = turn(s.first, s.second, t.first);
        auto q = as<orient::Point>({s.first, s.second, t.first});
        CHECK(orient::direction(q[0], q[1], q[2]) == (n > 0 ? "left" : n < 0 ? "right" : "straight on"));
    }
    for (int round = 0; round < 4000; round++) {
        std::vector<Two> all;
        std::vector<any1::Line> given;
        for (int i = pick(2, 9); i > 0; i--) {
            Two s = line();
            if (round % 3) s = {{pick(0, 80), pick(0, 50)}, {}}, s.second = {s.first.first + pick(0, 20), s.first.second + pick(1, 10)};
            all.push_back(s);
            given.push_back({s.first, s.second});
        }
        bool any = false;
        for (size_t i = 0; i < all.size(); i++) for (size_t j = 0; j < i; j++) any = any || meet(all[i], all[j]);
        auto [a, b] = any1::findAnyCrossing(given);
        CHECK((a >= 0) == any);
        CHECK(a < 0 || meet(all[a], all[b]));

        // lines without touching ends, and without three through one point
        std::set<std::pair<int, int>> want, found;
        std::vector<all1::Line> free;
        std::vector<all1::Point> places;
        bool good = true;
        for (const Two& s : all) {
            good = good && s.first.first != s.second.first;
            free.push_back({all1::Point(s.first), all1::Point(s.second)});
        }
        for (int j = 0; j < (int)all.size() && good; j++) for (int i = 0; i < j; i++) {
            if (!meet(all[i], all[j])) continue;
            want.insert({i, j});
            good = good && all1::cross(free[i], free[j]);
            if (!good) break;
            all1::Point p = all1::crossing(free[i], free[j]);
            for (auto q : places) good = good && std::hypot(p.first - q.first, p.second - q.second) > 1e-6;
            places.push_back(p);
        }
        if (!good) continue;
        double x = -1;
        for (const auto& c : all1::findAllCrossings(free)) {
            CHECK(c.at.first >= x && found.insert({c.a, c.b}).second);
            x = c.at.first;
        }
        CHECK(found == want);
    }
}

void shapes() {
    for (int round = 0; round < 3000; round++) {
        auto corners = outline(7);
        Spot p{pick(0, 10) * 10, pick(0, 6) * 10};
        bool border = false;
        int rays = 0;
        for (const Two& s : sides(corners)) {
            border = border || on(s, p);
            rays += meet({p, {100003, 90017 + p.second}}, s);
        }
        CHECK(pip::isInside(as<pip::Point>(corners), {p.first, p.second}) == (border || rays % 2));
    }
    for (int round = 0; round < 500; round++) {
        std::vector<Spot> two[2] = {outline(6), outline(6)};
        bool free = true, apartShapes = true;
        for (int k : {0, 1}) for (const Two& s : sides(two[k])) for (Spot p : two[1 - k]) free = free && turn(s.first, s.second, p) != 0;
        if (!free) continue;
        for (const Two& s : sides(two[0])) for (const Two& t : sides(two[1])) apartShapes = apartShapes && !meet(s, t);
        over1::Shape a = as<over1::Point>(two[0]), b = as<over1::Point>(two[1]);
        double size[2][2] = {};
        for (const auto& r : over1::overlay(a, b)) size[r.inFirst][r.inSecond] += over1::area(r.outline);
        if (apartShapes) {              // one shape may be a hole in the other
            if (over1::isInside(b, a[0])) size[0][1] -= std::abs(over1::area(a));
            if (over1::isInside(a, b[0])) size[1][0] -= std::abs(over1::area(b));
        }
        CHECK(std::abs(size[1][1] + size[1][0] - std::abs(over1::area(a))) < 1e-6);
        CHECK(std::abs(size[1][1] + size[0][1] - std::abs(over1::area(b))) < 1e-6);
        if (round >= 60) continue;
        double both = 0;                // the shared part, measured with small squares
        for (int x = 0; x < 100; x++) for (int y = 0; y < 60; y++) both += over1::isInside(a, {x + 0.513, y + 0.517}) && over1::isInside(b, {x + 0.513, y + 0.517});
        CHECK(std::abs(both - size[1][1]) < 45);
    }
}

void points() {
    for (int round = 0; round < 1500; round++) {
        auto some = cloud(2, 12);
        auto cells = vor::voronoi(as<vor::Point>(some), 100, 60);
        double sum = 0;
        for (const auto& c : cells) {
            over1::Shape s;
            for (auto p : c) s.push_back({p.x, p.y});
            sum += over1::area(s);
        }
        CHECK(std::abs(sum - 6000) < 1e-6);
        for (int i = 0; i < 10; i++) {
            Spot p{pick(0, 99), pick(0, 59)};
            std::vector<std::pair<double, int>> near;
            for (size_t k = 0; k < some.size(); k++) near.push_back({std::hypot(some[k].first - p.first - 0.31, some[k].second - p.second - 0.37), k});
            std::sort(near.begin(), near.end());
            over1::Shape s;
            for (auto q : cells[near[0].second]) s.push_back({q.x, q.y});
            CHECK(near[1].first - near[0].first < 1e-6 || over1::isInside(s, {p.first + 0.31, p.second + 0.37}));
        }

        some = cloud(3, 9);             // a corner is a point outside of all triangles and lines of the others
        std::set<Spot> corners;
        for (Spot p : some) {
            bool covered = false;
            for (Spot a : some) for (Spot b : some) {
                if (a == p || b == p || a == b) continue;
                covered = covered || on({a, b}, p);
                for (Spot c : some) covered = covered || (turn(a, b, p) > 0 && turn(b, c, p) > 0 && turn(c, a, p) > 0);
            }
            if (!covered) corners.insert(p);
        }
        auto quick = quick::convexHull(some);
        std::reverse(quick.begin(), quick.end());
        double area = 0;
        for (const auto& hull : {back(graham1::convexHull(as<graham1::Point>(some))), back(graham2::convexHull(as<graham2::Point>(some))), back(jarvis::convexHull(as<jarvis::Point>(some))), quick}) {
            CHECK(hull.size() == corners.size() && std::set<Spot>(hull.begin(), hull.end()) == corners);
            size_t n = hull.size();
            for (size_t i = 0; n > 2 && i < n; i++) CHECK(turn(hull[i], hull[(i + 1) % n], hull[(i + 2) % n]) > 0);
            area = over1::area(as<over1::Point>(hull));
        }
        if (corners.size() > 2) {
            auto p = as<del::Point>(some);
            for (const auto& t : del::triangulate(p)) {
                area -= turn(some[t[0]], some[t[1]], some[t[2]]) / 2.0;
                for (auto q : p) CHECK(!del::inCircle(p[t[0]], p[t[1]], p[t[2]], q));
            }
            CHECK(std::abs(area) < 1e-6);
        }

        std::vector<Spot> many;
        for (int i = pick(2, 40); i > 0; i--) many.push_back({pick(0, 50), pick(0, 30)});
        double best = 1e9;
        for (size_t i = 0; i < many.size(); i++) for (size_t j = 0; j < i; j++) best = std::min(best, apart(many[i], many[j]));
        CHECK(std::abs(pair1::closestPair(as<pair1::Point>(many)).distance - best) < 1e-9);
        CHECK(std::abs(pair2::closestPair(as<pair2::Point>(many)).distance - best) < 1e-9);

        std::vector<rng::Point> tree, want, found;
        for (auto [x, y] : cloud(1, 20)) tree.push_back({(int)x, (int)y});
        rng::Box window{{pick(0, 90), pick(0, 50)}, {}};
        window.high = {window.low[0] + pick(0, 60), window.low[1] + pick(0, 40)};
        for (auto p : tree) if (window.low[0] <= p[0] && p[0] <= window.high[0] && window.low[1] <= p[1] && p[1] <= window.high[1]) want.push_back(p);
        rng::build(tree, 0, tree.size());
        rng::find(tree, 0, tree.size(), window, {{INT_MIN, INT_MIN}, {INT_MAX, INT_MAX}}, 0, found);
        std::sort(want.begin(), want.end());
        std::sort(found.begin(), found.end());
        CHECK(want == found);
    }
}

void maps() {
    for (int round = 0; round < 500; round++) {
        auto ends = cloud(5, 8);
        std::vector<Two> all;
        std::vector<place::Line> given;
        for (int tries = 0; tries < 40 && all.size() < 10; tries++) {
            Two s = pick(0, 2) ? Two{ends[pick(0, ends.size() - 1)], ends[pick(0, ends.size() - 1)]} : line();
            if (s.second < s.first) std::swap(s.first, s.second);
            bool fine = s.first.first != s.second.first;
            for (const Two& t : all) {
                if (!meet(s, t)) continue;
                bool same = s.first == t.first || s.first == t.second || s.second == t.first || s.second == t.second;
                int zeros = !turn(s.first, s.second, t.first) + !turn(s.first, s.second, t.second) + !turn(t.first, t.second, s.first) + !turn(t.first, t.second, s.second);
                fine = fine && same && zeros == 2;
            }
            if (!fine) continue;
            all.push_back(s);
            given.push_back({s.first, s.second});
        }
        if (all.empty()) continue;
        place::Map city(given);
        for (int i = 0; i < 30; i++) {
            Spot p{pick(0, 100), pick(0, 60)};
            bool border = false;
            int below = -1, above = -1;
            for (int k = 0; k < (int)all.size(); k++) {
                auto [a, b] = all[k];
                border = border || a.first == p.first || b.first == p.first;
                if (p.first < a.first || b.first < p.first) continue;
                double h = place::heightAt(given[k], p.first);
                if (turn(a, b, p) >= 0 && (below < 0 || h > place::heightAt(given[below], p.first))) below = k;
                if (turn(a, b, p) <= 0 && (above < 0 || h < place::heightAt(given[above], p.first))) above = k;
            }
            if (!border) CHECK(city.locate(p) == std::make_pair(below, above));
        }
    }
}

int main() {
    lines();
    shapes();
    points();
    maps();
    std::cout << "geometry ok\n";
}
