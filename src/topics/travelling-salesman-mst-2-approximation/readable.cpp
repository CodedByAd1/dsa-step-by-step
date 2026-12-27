#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

struct Point { double x, y; };
double apart(Point a, Point b) { return hypot(a.x - b.x, a.y - b.y); }

// Prim's algorithm. Returns the children of each point. Point 0 is the root.
vector<vector<int>> spanningTree(const vector<Point>& points) {
    int n = (int)points.size();
    vector<vector<int>> children(n);
    vector<int> near(n, 0);                         // the closest point of the tree
    vector<bool> inside(n);
    inside[0] = true;
    for (int round = 1; round < n; round++) {
        int next = -1;
        for (int v = 0; v < n; v++) {
            if (!inside[v] && (next < 0 || apart(points[v], points[near[v]]) < apart(points[next], points[near[next]]))) next = v;
        }
        inside[next] = true;
        children[near[next]].push_back(next);
        for (int v = 0; v < n; v++) {
            if (!inside[v] && apart(points[v], points[next]) < apart(points[v], points[near[v]])) near[v] = next;
        }
    }
    return children;
}

void visit(int v, const vector<vector<int>>& children, vector<int>& tour) {
    tour.push_back(v);
    for (int child : children[v]) visit(child, children, tour);
}

// The points in preorder of the tree. Less than twice as long as the shortest tour.
vector<int> shortTour(const vector<Point>& points) {
    vector<int> tour;
    visit(0, spanningTree(points), tour);
    return tour;
}

double tourLength(const vector<Point>& points, const vector<int>& tour) {
    double sum = 0;
    for (size_t i = 0; i < tour.size(); i++) sum += apart(points[tour[i]], points[tour[(i + 1) % tour.size()]]);
    return sum;
}

int main() {
    vector<Point> points = {{12, 14}, {30, 50}, {46, 24}, {58, 38}, {70, 8}, {90, 34}, {76, 54}, {34, 30}, {62, 20}};
    vector<int> tour = shortTour(points);
    for (int v : tour) cout << v << ' ';                                    // 0 7 2 8 4 3 6 5 1
    cout << '\n' << round(tourLength(points, tour) * 10) / 10 << '\n';      // 254.7
}
