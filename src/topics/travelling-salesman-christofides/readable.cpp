#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

struct Point { double x, y; };
struct Road { int a, b; };
double apart(Point a, Point b) { return hypot(a.x - b.x, a.y - b.y); }

// Prim's algorithm. Returns the roads of the shortest tree.
vector<Road> spanningTree(const vector<Point>& points) {
    int n = (int)points.size();
    vector<int> near(n, 0);                         // the closest point of the tree
    vector<bool> inside(n);
    inside[0] = true;
    vector<Road> roads;
    for (int round = 1; round < n; round++) {
        int next = -1;
        for (int v = 0; v < n; v++) {
            if (!inside[v] && (next < 0 || apart(points[v], points[near[v]]) < apart(points[next], points[near[next]]))) next = v;
        }
        inside[next] = true;
        roads.push_back({near[next], next});
        for (int v = 0; v < n; v++) {
            if (!inside[v] && apart(points[v], points[next]) < apart(points[v], points[near[v]])) near[v] = next;
        }
    }
    return roads;
}

// Joins all odd towns in pairs. Tries everything, so use it for about 20 odd towns at most.
vector<Road> shortestPairs(const vector<Point>& points, const vector<int>& odd) {
    int k = (int)odd.size();
    vector<double> best(1 << k, INFINITY);          // the least length that pairs up this group of towns
    vector<Road> last(1 << k);                      // the pair that was added last
    best[0] = 0;
    for (int group = 0; group + 1 < 1 << k; group++) {
        if (best[group] == INFINITY) continue;
        int i = 0;
        while (group >> i & 1) i++;                 // the first town without a partner
        for (int j = i + 1; j < k; j++) {
            if (group >> j & 1) continue;
            int next = group | 1 << i | 1 << j;
            double length = best[group] + apart(points[odd[i]], points[odd[j]]);
            if (length < best[next]) {
                best[next] = length;
                last[next] = {i, j};
            }
        }
    }
    vector<Road> pairs;
    for (int group = (1 << k) - 1; group > 0;) {
        auto [i, j] = last[group];
        pairs.push_back({odd[i], odd[j]});
        group &= ~(1 << i | 1 << j);
    }
    return pairs;
}

// Hierholzer's algorithm: uses every road exactly once and comes back.
vector<int> walkAllRoads(const vector<Road>& roads, int n) {
    vector<vector<int>> at(n);                      // the roads at each town
    for (size_t i = 0; i < roads.size(); i++) {
        at[roads[i].a].push_back((int)i);
        at[roads[i].b].push_back((int)i);
    }
    vector<bool> used(roads.size());
    vector<int> stack = {0}, walk;
    while (!stack.empty()) {
        int town = stack.back();
        while (!at[town].empty() && used[at[town].back()]) at[town].pop_back();
        if (at[town].empty()) {
            walk.push_back(town);
            stack.pop_back();
        } else {
            int i = at[town].back();
            used[i] = true;
            stack.push_back(roads[i].a == town ? roads[i].b : roads[i].a);
        }
    }
    return walk;
}

// A tour that is less than 1.5 times as long as the shortest one.
vector<int> christofides(const vector<Point>& points) {
    int n = (int)points.size();
    vector<Road> roads = spanningTree(points);
    vector<int> count(n), odd, tour;
    for (Road r : roads) {
        count[r.a]++;
        count[r.b]++;
    }
    for (int v = 0; v < n; v++) {
        if (count[v] % 2 == 1) odd.push_back(v);
    }
    for (Road r : shortestPairs(points, odd)) roads.push_back(r);
    vector<bool> visited(n);
    for (int town : walkAllRoads(roads, n)) {
        if (!visited[town]) tour.push_back(town);   // keep only the first visit of each town
        visited[town] = true;
    }
    return tour;
}

double tourLength(const vector<Point>& points, const vector<int>& tour) {
    double sum = 0;
    for (size_t i = 0; i < tour.size(); i++) sum += apart(points[tour[i]], points[tour[(i + 1) % tour.size()]]);
    return sum;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    vector<int> tour = christofides(points);
    for (int v : tour) cout << v << ' ';                                    // 0 7 2 8 4 5 6 3 1
    cout << '\n' << round(tourLength(points, tour) * 10) / 10 << '\n';      // 223.5
}
