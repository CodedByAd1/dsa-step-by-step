#include <algorithm>
#include <climits>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

class Dinic {
    struct Edge { int to, space; };            // space: how much more can go along it
    vector<Edge> edges;                        // edge i goes forward, edge i ^ 1 is its way back
    vector<vector<int>> graph;                 // the numbers of the edges that start at each node
    vector<int> level;
    vector<size_t> next;                       // for each node, the edge to try next

    bool findLevels(int source, int sink) {
        level.assign(graph.size(), -1);
        level[source] = 0;
        queue<int> waiting;
        waiting.push(source);
        while (!waiting.empty()) {
            int u = waiting.front();
            waiting.pop();
            for (int i : graph[u]) {
                if (edges[i].space == 0 || level[edges[i].to] != -1) continue;
                level[edges[i].to] = level[u] + 1;
                waiting.push(edges[i].to);
            }
        }
        return level[sink] != -1;
    }

    // Sends up to `amount` from u to the sink, going up one level with each edge.
    int send(int u, int sink, int amount) {
        if (u == sink) return amount;
        for (; next[u] < graph[u].size(); next[u]++) {
            int i = graph[u][next[u]], v = edges[i].to;
            if (edges[i].space == 0 || level[v] != level[u] + 1) continue;
            int sent = send(v, sink, min(amount, edges[i].space));
            if (sent > 0) {
                edges[i].space -= sent;
                edges[i ^ 1].space += sent;
                return sent;
            }
        }
        return 0;                              // nothing gets through here in this phase
    }

public:
    explicit Dinic(int n) : graph(n) {}

    void addEdge(int u, int v, int capacity) {
        graph[u].push_back((int)edges.size());
        edges.push_back({v, capacity});
        graph[v].push_back((int)edges.size());
        edges.push_back({u, 0});
    }

    int maxFlow(int source, int sink) {
        int total = 0;
        while (findLevels(source, sink)) {
            next.assign(graph.size(), 0);
            while (int sent = send(source, sink, INT_MAX)) total += sent;
        }
        return total;
    }
};

int main() {
    Dinic network(4);
    network.addEdge(0, 1, 8);
    network.addEdge(0, 2, 5);
    network.addEdge(1, 2, 4);
    network.addEdge(1, 3, 3);
    network.addEdge(2, 3, 9);
    cout << network.maxFlow(0, 3) << '\n';     // 12
}
