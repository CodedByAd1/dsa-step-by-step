#include <iostream>
#include <vector>
using namespace std;

// Same order, with a stack of our own. Long paths cannot use up the call stack.
vector<int> dfs(const vector<vector<int>>& graph, int start) {
    vector<bool> marked(graph.size(), false);
    vector<size_t> next(graph.size(), 0);      // for each node, the neighbour to check next
    vector<int> order = {start}, stack = {start};
    marked[start] = true;
    while (!stack.empty()) {
        int u = stack.back();
        if (next[u] == graph[u].size()) {
            stack.pop_back();                  // nothing left to check here, go back
            continue;
        }
        int v = graph[u][next[u]++];
        if (marked[v]) continue;
        marked[v] = true;
        order.push_back(v);
        stack.push_back(v);                    // go deeper first, the others wait
    }
    return order;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
    for (int u : dfs(graph, 0)) cout << u << ' ';   // 0 1 3 2 4
}
