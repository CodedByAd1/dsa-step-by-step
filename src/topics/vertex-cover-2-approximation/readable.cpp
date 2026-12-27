#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// A group of nodes that touches every edge. At most twice as large as the smallest one.
vector<int> vertexCover(int n, const vector<pair<int, int>>& edges) {
    vector<bool> inCover(n);
    for (auto [u, v] : edges) {
        if (!inCover[u] && !inCover[v]) inCover[u] = inCover[v] = true;     // one is needed, so take both
    }
    vector<int> cover;
    for (int v = 0; v < n; v++) {
        if (inCover[v]) cover.push_back(v);
    }
    return cover;
}

int main() {
    // 0 = A, 1 = B, ... 7 = H
    vector<pair<int, int>> edges = {{0, 2}, {1, 2}, {2, 3}, {2, 5}, {3, 5}, {4, 5}, {5, 6}, {5, 7}, {6, 7}};
    for (int v : vertexCover(8, edges)) cout << v << ' ';       // 0 2 3 5 6 7
    cout << '\n';
}
