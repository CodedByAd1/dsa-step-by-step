#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// The nodes so that every edge goes to a later node. Empty if there is a cycle.
vector<int> topologicalSort(const vector<vector<int>>& graph) {
    int n = (int)graph.size();
    vector<int> incoming(n, 0), order;
    for (const auto& edges : graph) {
        for (int v : edges) incoming[v]++;
    }
    queue<int> ready;
    for (int u = 0; u < n; u++) {
        if (incoming[u] == 0) ready.push(u);
    }
    while (!ready.empty()) {
        int u = ready.front();
        ready.pop();
        order.push_back(u);
        for (int v : graph[u]) {
            if (--incoming[v] == 0) ready.push(v);   // nothing has to come before v any more
        }
    }
    if ((int)order.size() < n) return {};
    return order;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    for (int u : topologicalSort({{2}, {2}, {3}, {}})) cout << u << ' ';   // 0 1 2 3
    cout << '\n' << topologicalSort({{1}, {0}}).size() << '\n';            // 0
}
