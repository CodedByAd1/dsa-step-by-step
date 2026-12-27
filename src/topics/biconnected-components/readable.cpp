#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

using Edge = pair<int, int>;

// For edges that go both ways, with at most one edge between two nodes.
struct BlockFinder {
    const vector<vector<int>>& graph;
    vector<int> time, low;
    vector<Edge> stack;                        // edges that have no component yet
    vector<vector<Edge>> components;
    int clock = 0;

    explicit BlockFinder(const vector<vector<int>>& g) : graph(g), time(g.size(), 0), low(g.size(), 0) {
        for (int u = 0; u < (int)g.size(); u++) {
            if (time[u] == 0) visit(u, -1);
        }
    }

    void visit(int u, int cameFrom) {
        time[u] = low[u] = ++clock;
        for (int v : graph[u]) {
            if (v == cameFrom) continue;
            if (time[v] == 0) {
                stack.push_back({u, v});
                visit(v, u);
                low[u] = min(low[u], low[v]);
                if (low[v] >= time[u]) {       // nothing behind v gets back past u
                    auto cut = find(stack.begin(), stack.end(), Edge(u, v));
                    components.push_back(vector<Edge>(cut, stack.end()));
                    stack.erase(cut, stack.end());
                }
            } else if (time[v] < time[u]) {    // each edge is put on the stack only once
                stack.push_back({u, v});
                low[u] = min(low[u], time[v]);
            }
        }
    }
};

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    vector<vector<int>> graph = {{1, 2}, {0, 2}, {0, 1, 3}, {2}};
    for (const auto& component : BlockFinder(graph).components) {
        for (auto [u, v] : component) cout << u << '-' << v << ' ';
        cout << '\n';
    }
    // 2-3
    // 0-1 1-2 2-0
}
