#include <climits>
#include <iostream>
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
    distance[start] = 0;

    while (true) {
        int u = -1;                            // look at every open node, take the closest
        for (int v = 0; v < n; v++) {
            if (!finished[v] && distance[v] != INF && (u == -1 || distance[v] < distance[u])) u = v;
        }
        if (u == -1) return;                   // the others cannot be reached
        finished[u] = true;
        for (const Edge& e : graph[u]) {
            if (distance[u] + e.length < distance[e.to]) {
                distance[e.to] = distance[u] + e.length;
                previous[e.to] = u;
            }
        }
    }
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
    for (int d : distance) cout << d << ' ';   // 0 7 3 5
    cout << '\n' << previous[3] << '\n';       // 2
}
