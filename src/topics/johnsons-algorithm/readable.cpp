#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };
using Graph = vector<vector<Edge>>;

const int INF = INT_MAX;

// Bellman-Ford from an extra node that has an edge of length 0 to every node.
bool findHeights(int n, const vector<Edge>& edges, vector<int>& height) {
    height.assign(n, 0);
    for (int round = 0; round < n; round++) {
        bool changed = false;
        for (const Edge& e : edges) {
            if (height[e.from] + e.length < height[e.to]) {
                height[e.to] = height[e.from] + e.length;
                changed = true;
            }
        }
        if (!changed) return true;
    }
    return false;                              // the heights never settle: a negative cycle
}

vector<int> dijkstra(const Graph& graph, int start) {
    vector<int> distance(graph.size(), INF);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
    distance[start] = 0;
    heap.push({0, start});
    while (!heap.empty()) {
        auto [d, u] = heap.top();
        heap.pop();
        if (d > distance[u]) continue;
        for (const Edge& e : graph[u]) {
            if (d + e.length < distance[e.to]) {
                distance[e.to] = d + e.length;
                heap.push({distance[e.to], e.to});
            }
        }
    }
    return distance;
}

// Fills the shortest distances between all nodes. Returns false if there is a negative cycle.
bool johnson(int n, const vector<Edge>& edges, vector<vector<int>>& table) {
    vector<int> height;
    if (!findHeights(n, edges, height)) return false;

    Graph graph(n);
    for (const Edge& e : edges) {              // the new lengths are never negative
        graph[e.from].push_back({e.from, e.to, e.length + height[e.from] - height[e.to]});
    }
    table.clear();
    for (int u = 0; u < n; u++) {
        table.push_back(dijkstra(graph, u));
        for (int v = 0; v < n; v++) {          // real lengths again
            if (table[u][v] != INF) table[u][v] += height[v] - height[u];
        }
    }
    return true;
}

int main() {
    vector<vector<int>> table;
    johnson(4, {{0, 1, 3}, {1, 2, -1}, {0, 2, 5}, {2, 3, 2}, {3, 0, 4}}, table);
    for (const auto& row : table) {
        for (int d : row) cout << d << ' ';
        cout << '\n';
    }
    // 0 3 2 4
    // 5 0 -1 1
    // 6 9 0 2
    // 4 7 6 0
}
