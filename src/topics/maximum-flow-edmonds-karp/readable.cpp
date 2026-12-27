#include <algorithm>
#include <climits>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Edge { int from, to, capacity; };

// How much can flow from source to sink. Nodes are numbered from 0.
int maxFlow(int n, const vector<Edge>& edges, int source, int sink) {
    vector<vector<int>> space(n, vector<int>(n, 0));   // space[u][v]: how much more can go from u to v
    for (const Edge& e : edges) space[e.from][e.to] += e.capacity;

    int total = 0;
    while (true) {
        vector<int> previous(n, -1);           // breadth-first search finds the shortest path
        queue<int> waiting;
        previous[source] = source;
        waiting.push(source);
        while (!waiting.empty() && previous[sink] == -1) {
            int u = waiting.front();
            waiting.pop();
            for (int v = 0; v < n; v++) {
                if (previous[v] != -1 || space[u][v] == 0) continue;
                previous[v] = u;
                waiting.push(v);
            }
        }
        if (previous[sink] == -1) return total;

        int amount = INT_MAX;
        for (int v = sink; v != source; v = previous[v]) amount = min(amount, space[previous[v]][v]);
        for (int v = sink; v != source; v = previous[v]) {
            space[previous[v]][v] -= amount;
            space[v][previous[v]] += amount;   // this much can be taken back later
        }
        total += amount;
    }
}

int main() {
    cout << maxFlow(4, {{0, 1, 8}, {0, 2, 5}, {1, 2, 4}, {1, 3, 3}, {2, 3, 9}}, 0, 3) << '\n';   // 12
}
