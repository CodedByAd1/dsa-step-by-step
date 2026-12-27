#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

// The node that stands for the group of u.
int find(vector<int>& parent, int u) {
    while (parent[u] != u) {
        parent[u] = parent[parent[u]];         // shorten the way for the next time
        u = parent[u];
    }
    return u;
}

// The edges of a minimum spanning tree. Nodes are numbered from 0.
vector<Edge> kruskal(int n, vector<Edge> edges) {
    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) { return a.length < b.length; });
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);     // every node is a group of its own

    vector<Edge> tree;
    for (const Edge& e : edges) {
        int a = find(parent, e.from), b = find(parent, e.to);
        if (a == b) continue;                  // same group: it would close a cycle
        parent[a] = b;                         // join the two groups
        tree.push_back(e);
    }
    return tree;
}

int main() {
    int total = 0;
    for (const Edge& e : kruskal(4, {{0, 1, 7}, {0, 2, 3}, {1, 2, 4}, {1, 3, 2}, {2, 3, 6}})) {
        cout << e.from << '-' << e.to << ' ';  // 1-3 0-2 1-2
        total += e.length;
    }
    cout << '\n' << total << '\n';             // 9
}
