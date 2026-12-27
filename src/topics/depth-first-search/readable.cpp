#include <iostream>
#include <vector>
using namespace std;

void visit(const vector<vector<int>>& graph, int u, vector<bool>& marked, vector<int>& order) {
    marked[u] = true;
    order.push_back(u);
    for (int v : graph[u]) {
        if (!marked[v]) visit(graph, v, marked, order);
    }
}

// The nodes in the order in which the search visits them. Nodes are numbered from 0.
vector<int> dfs(const vector<vector<int>>& graph, int start) {
    vector<bool> marked(graph.size(), false);
    vector<int> order;
    visit(graph, start, marked, order);
    return order;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
    for (int u : dfs(graph, 0)) cout << u << ' ';   // 0 1 3 2 4
}
