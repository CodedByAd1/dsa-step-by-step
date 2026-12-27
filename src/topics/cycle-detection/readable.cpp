#include <iostream>
#include <vector>
using namespace std;

using Graph = vector<vector<int>>;

bool visit(const Graph& graph, int u, int cameFrom, vector<bool>& marked) {
    marked[u] = true;
    for (int v : graph[u]) {
        if (v == cameFrom) continue;           // that is only the edge we came by
        if (marked[v] || visit(graph, v, u, marked)) return true;
    }
    return false;
}

// For edges that go both ways, with at most one edge between two nodes.
bool hasCycle(const Graph& graph) {
    vector<bool> marked(graph.size(), false);
    for (int u = 0; u < (int)graph.size(); u++) {
        if (!marked[u] && visit(graph, u, -1, marked)) return true;
    }
    return false;
}

// `path` holds the nodes between the start of the search and u.
bool visitDirected(const Graph& graph, int u, vector<bool>& marked, vector<bool>& path) {
    marked[u] = path[u] = true;
    for (int v : graph[u]) {
        if (path[v] || (!marked[v] && visitDirected(graph, v, marked, path))) return true;
    }
    path[u] = false;
    return false;
}

// For edges that go one way.
bool hasDirectedCycle(const Graph& graph) {
    vector<bool> marked(graph.size(), false), path(graph.size(), false);
    for (int u = 0; u < (int)graph.size(); u++) {
        if (!marked[u] && visitDirected(graph, u, marked, path)) return true;
    }
    return false;
}

int main() {
    cout << boolalpha;
    cout << hasCycle({{1, 2}, {0, 2}, {0, 1}}) << '\n';      // true
    cout << hasCycle({{1, 2}, {0}, {0}}) << '\n';            // false
    cout << hasDirectedCycle({{1, 2}, {2}, {}}) << '\n';     // false
    cout << hasDirectedCycle({{1}, {2}, {0}}) << '\n';       // true
}
