#include <climits>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

const int INF = INT_MAX;

// Same result, but only nodes whose distance has changed are looked at again.
bool bellmanFord(int n, const vector<Edge>& edges, int start, vector<int>& distance) {
    vector<vector<Edge>> graph(n);
    for (const Edge& e : edges) graph[e.from].push_back(e);

    distance.assign(n, INF);
    vector<int> steps(n, 0);                       // how many edges the best path has
    vector<bool> waiting(n, false);
    queue<int> line;
    distance[start] = 0;
    line.push(start);
    waiting[start] = true;
    while (!line.empty()) {
        int u = line.front();
        line.pop();
        waiting[u] = false;
        for (const Edge& e : graph[u]) {
            if (distance[u] + e.length >= distance[e.to]) continue;
            distance[e.to] = distance[u] + e.length;
            steps[e.to] = steps[u] + 1;
            if (steps[e.to] >= n) return false;    // so long that a node comes twice: a negative cycle
            if (!waiting[e.to]) {
                waiting[e.to] = true;
                line.push(e.to);
            }
        }
    }
    return true;
}

int main() {
    vector<int> distance;
    cout << boolalpha;
    cout << bellmanFord(4, {{0, 1, 6}, {0, 2, 7}, {2, 1, -3}, {1, 3, 5}}, 0, distance) << '\n';   // true
    for (int d : distance) cout << d << ' ';                                                       // 0 4 7 9
    cout << '\n' << bellmanFord(3, {{0, 1, 1}, {1, 2, -3}, {2, 0, 1}}, 0, distance) << '\n';      // false
}
