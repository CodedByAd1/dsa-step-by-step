#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

using Graph = vector<vector<int>>;
enum State { NEW, ON_PATH, PLACED };

bool visit(const Graph& graph, int u, vector<State>& state, vector<int>& order) {
    state[u] = ON_PATH;
    for (int v : graph[u]) {
        if (state[v] == ON_PATH) return false;               // a cycle has no first node
        if (state[v] == NEW && !visit(graph, v, state, order)) return false;
    }
    state[u] = PLACED;
    order.push_back(u);                        // everything after u is placed already
    return true;
}

// The nodes so that every edge goes to a later node. Empty if there is a cycle.
vector<int> topologicalSort(const Graph& graph) {
    vector<State> state(graph.size(), NEW);
    vector<int> order;
    for (int u = 0; u < (int)graph.size(); u++) {
        if (state[u] == NEW && !visit(graph, u, state, order)) return {};
    }
    reverse(order.begin(), order.end());       // nodes were placed from the back
    return order;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    for (int u : topologicalSort({{2}, {2}, {3}, {}})) cout << u << ' ';   // 1 0 2 3
    cout << '\n' << topologicalSort({{1}, {0}}).size() << '\n';            // 0
}
