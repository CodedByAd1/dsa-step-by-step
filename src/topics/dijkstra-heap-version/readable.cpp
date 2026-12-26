#include <algorithm>
#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Edge { int to, length; };

const int INF = INT_MAX;

// Fills distance and previous for every node. Nodes are numbered from 0.
void dijkstra(const vector<vector<Edge>>& graph, int start,
              vector<int>& distance, vector<int>& previous) {
    int n = (int)graph.size();
    distance.assign(n, INF);
    previous.assign(n, -1);
    vector<bool> finished(n, false);

    // Each entry is (distance, node). greater<> puts the smallest on top.
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
    distance[start] = 0;
    heap.push({0, start});

    while (!heap.empty()) {
        auto [d, u] = heap.top();        // the closest node not finished yet
        heap.pop();
        if (finished[u]) continue;       // an old entry, already improved
        finished[u] = true;
        for (const Edge& e : graph[u]) {
            if (d + e.length < distance[e.to]) {
                distance[e.to] = d + e.length;
                previous[e.to] = u;
                heap.push({distance[e.to], e.to});
            }
        }
    }
}

// Follows the previous nodes back to the start.
vector<int> pathTo(const vector<int>& previous, int node) {
    vector<int> path;
    for (; node != -1; node = previous[node]) path.push_back(node);
    reverse(path.begin(), path.end());
    return path;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    vector<vector<Edge>> graph = {
        {{1, 7}, {2, 3}},
        {{0, 7}, {3, 2}},
        {{0, 3}, {3, 2}},
        {{1, 2}, {2, 2}},
    };
    vector<int> distance, previous;
    dijkstra(graph, 0, distance, previous);
    cout << distance[1] << '\n';                                // 7
    for (int node : pathTo(previous, 3)) cout << node << ' ';   // 0 2 3
}
