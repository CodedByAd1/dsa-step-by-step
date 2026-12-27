#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Tarjan {
    const vector<vector<int>>& graph;
    vector<int> time, low;                     // when visited, and how far back it can get
    vector<int> number;                        // the component of each node, 0 while it is on the stack
    vector<int> stack;
    int clock = 0, count = 0;

    explicit Tarjan(const vector<vector<int>>& g)
        : graph(g), time(g.size(), 0), low(g.size(), 0), number(g.size(), 0) {
        for (int u = 0; u < (int)g.size(); u++) {
            if (time[u] == 0) visit(u);
        }
    }

    void visit(int u) {
        time[u] = low[u] = ++clock;
        stack.push_back(u);
        for (int v : graph[u]) {
            if (time[v] == 0) {
                visit(v);
                low[u] = min(low[u], low[v]);
            } else if (number[v] == 0) {       // v is still on the stack
                low[u] = min(low[u], time[v]);
            }
        }
        if (low[u] != time[u]) return;
        count++;                               // u cannot get back any further, so it closes a component
        while (number[u] == 0) {
            number[stack.back()] = count;
            stack.pop_back();
        }
    }
};

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1}, {2}, {0, 3}, {4}, {3}};
    for (int k : Tarjan(graph).number) cout << k << ' ';   // 2 2 2 1 1
}
