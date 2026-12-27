#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Edge { int to, cost; };
struct Way { int cost; vector<int> nodes; };

const int INF = INT_MAX;

// The nodes are numbered stage by stage, so every edge leads to a larger number.
// Node 0 is the start and the last node is the end.
Way cheapestWay(const vector<vector<Edge>>& graph) {
    int last = (int)graph.size() - 1;
    vector<int> cost(graph.size(), INF), next(graph.size(), -1);
    cost[last] = 0;
    for (int u = last - 1; u >= 0; u--) {        // work from the end back to the start
        for (const Edge& e : graph[u]) {
            if (cost[e.to] != INF && e.cost + cost[e.to] < cost[u]) {
                cost[u] = e.cost + cost[e.to];
                next[u] = e.to;
            }
        }
    }
    if (cost[0] == INF) return {INF, {}};

    vector<int> way = {0};
    while (way.back() != last) way.push_back(next[way.back()]);
    return {cost[0], way};
}

int main() {
    // 0 = S, 1 = A, 2 = B, 3 = C, 4 = D, 5 = E, 6 = T
    Way way = cheapestWay({{{1, 4}, {2, 2}, {3, 7}}, {{4, 8}}, {{4, 9}, {5, 5}}, {{5, 1}}, {{6, 3}}, {{6, 6}}, {}});
    cout << way.cost << ':';
    for (int u : way.nodes) cout << ' ' << u;   // 13: 0 2 5 6
}
