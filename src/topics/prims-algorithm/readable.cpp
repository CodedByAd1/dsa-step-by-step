#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

// Without this, the queue would hand back the longest edge first.
struct Longer {
    bool operator()(const Edge& a, const Edge& b) const { return a.length > b.length; }
};

// The edges of a minimum spanning tree. graph[u] holds the edges that start at u.
vector<Edge> prim(const vector<vector<Edge>>& graph, int start) {
    vector<bool> inside(graph.size(), false);
    priority_queue<Edge, vector<Edge>, Longer> heap;
    vector<Edge> tree;
    inside[start] = true;
    for (const Edge& e : graph[start]) heap.push(e);

    while (!heap.empty()) {
        Edge shortest = heap.top();
        heap.pop();
        if (inside[shortest.to]) continue;     // it would close a cycle
        inside[shortest.to] = true;
        tree.push_back(shortest);
        for (const Edge& e : graph[shortest.to]) {
            if (!inside[e.to]) heap.push(e);
        }
    }
    return tree;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    vector<vector<Edge>> graph = {
        {{0, 1, 7}, {0, 2, 3}},
        {{1, 0, 7}, {1, 2, 4}, {1, 3, 2}},
        {{2, 0, 3}, {2, 1, 4}, {2, 3, 6}},
        {{3, 1, 2}, {3, 2, 6}},
    };
    int total = 0;
    for (const Edge& e : prim(graph, 0)) {
        cout << e.from << '-' << e.to << ' ';  // 0-2 2-1 1-3
        total += e.length;
    }
    cout << '\n' << total << '\n';             // 9
}
