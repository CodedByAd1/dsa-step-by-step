#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Edge { int to, length; };
using Graph = vector<vector<Edge>>;

const int INF = INT_MAX;

void visit(const Graph& graph, int u, vector<bool>& marked, vector<int>& order) {
    marked[u] = true;
    for (const Edge& e : graph[u]) {
        if (!marked[e.to]) visit(graph, e.to, marked, order);
    }
    order.push_back(u);
}

vector<int> topologicalOrder(const Graph& graph) {
    vector<bool> marked(graph.size(), false);
    vector<int> order;
    for (int u = 0; u < (int)graph.size(); u++) {
        if (!marked[u]) visit(graph, u, marked, order);
    }
    reverse(order.begin(), order.end());
    return order;
}

// The graph must have no cycle. Lengths may be negative.
vector<int> shortestPaths(const Graph& graph, int start) {
    vector<int> distance(graph.size(), INF);
    distance[start] = 0;
    for (int u : topologicalOrder(graph)) {    // every edge into u was used before u has its turn
        if (distance[u] == INF) continue;
        for (const Edge& e : graph[u]) {
            distance[e.to] = min(distance[e.to], distance[u] + e.length);
        }
    }
    return distance;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    Graph graph = {{{1, 4}, {2, 2}}, {{3, -3}}, {{3, 1}}, {}};
    for (int d : shortestPaths(graph, 0)) cout << d << ' ';   // 0 4 2 1
}
