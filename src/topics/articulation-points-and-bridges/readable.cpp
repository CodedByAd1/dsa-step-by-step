#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// For edges that go both ways, with at most one edge between two nodes.
struct CutFinder {
    const vector<vector<int>>& graph;
    vector<int> time, low;                     // when visited, and how far back it can get by another way
    vector<bool> isCut;
    vector<pair<int, int>> bridges;
    int clock = 0;

    explicit CutFinder(const vector<vector<int>>& g)
        : graph(g), time(g.size(), 0), low(g.size(), 0), isCut(g.size(), false) {
        for (int u = 0; u < (int)g.size(); u++) {
            if (time[u] == 0) visit(u, -1);
        }
    }

    void visit(int u, int cameFrom) {
        time[u] = low[u] = ++clock;
        int branches = 0;
        for (int v : graph[u]) {
            if (v == cameFrom) continue;
            if (time[v]) {
                low[u] = min(low[u], time[v]);
                continue;
            }
            branches++;
            visit(v, u);
            low[u] = min(low[u], low[v]);
            if (low[v] > time[u]) bridges.push_back({u, v});       // v has no other way back
            if (cameFrom != -1 && low[v] >= time[u]) isCut[u] = true;
        }
        if (cameFrom == -1 && branches > 1) isCut[u] = true;       // its branches meet only there
    }
};

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1, 2}, {0, 2}, {0, 1, 3}, {2, 4}, {3}};
    CutFinder finder(graph);
    for (int u = 0; u < 5; u++) {
        if (finder.isCut[u]) cout << u << ' ';                     // 2 3
    }
    cout << '\n';
    for (auto [u, v] : finder.bridges) cout << u << '-' << v << ' ';   // 3-4 2-3
}
