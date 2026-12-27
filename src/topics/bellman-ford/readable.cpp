#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

const int INF = INT_MAX;

// Fills the shortest distances from start. Returns false if there is a negative cycle.
bool bellmanFord(int n, const vector<Edge>& edges, int start, vector<int>& distance) {
    distance.assign(n, INF);
    distance[start] = 0;
    for (int round = 1; round <= n; round++) {     // a shortest path has at most n - 1 edges
        bool changed = false;
        for (const Edge& e : edges) {
            if (distance[e.from] == INF) continue;
            if (distance[e.from] + e.length < distance[e.to]) {
                distance[e.to] = distance[e.from] + e.length;
                changed = true;
            }
        }
        if (!changed) return true;                 // nothing can change any more
    }
    return false;                                  // round n still found shorter paths
}

int main() {
    vector<int> distance;
    cout << boolalpha;
    cout << bellmanFord(4, {{0, 1, 6}, {0, 2, 7}, {2, 1, -3}, {1, 3, 5}}, 0, distance) << '\n';   // true
    for (int d : distance) cout << d << ' ';                                                       // 0 4 7 9
    cout << '\n' << bellmanFord(3, {{0, 1, 1}, {1, 2, -3}, {2, 0, 1}}, 0, distance) << '\n';      // false
}
