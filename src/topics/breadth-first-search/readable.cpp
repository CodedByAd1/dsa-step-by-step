#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// The fewest steps from start to every node, or -1 if there is no path. Nodes are numbered from 0.
vector<int> bfs(const vector<vector<int>>& graph, int start) {
    vector<int> steps(graph.size(), -1);       // -1 also means "not marked"
    queue<int> waiting;
    steps[start] = 0;
    waiting.push(start);
    while (!waiting.empty()) {
        int u = waiting.front();
        waiting.pop();
        for (int v : graph[u]) {
            if (steps[v] != -1) continue;
            steps[v] = steps[u] + 1;
            waiting.push(v);
        }
    }
    return steps;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}};
    for (int s : bfs(graph, 0)) cout << s << ' ';   // 0 1 1 2 3
}
