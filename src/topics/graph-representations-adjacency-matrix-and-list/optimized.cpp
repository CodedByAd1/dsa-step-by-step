#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// All adjacency lists in one array, one after another.
// The neighbours of a are targets[first[a]] up to targets[first[a + 1] - 1].
struct CompactGraph {
    vector<int> first, targets;

    CompactGraph(int n, const vector<pair<int, int>>& edges) : first(n + 1, 0) {
        for (auto [a, b] : edges) {
            first[a + 1]++;
            first[b + 1]++;
        }
        for (int node = 0; node < n; node++) first[node + 1] += first[node];   // counts become places

        targets.resize(first[n]);
        vector<int> next = first;               // the next free place of each node
        for (auto [a, b] : edges) {
            targets[next[a]++] = b;
            targets[next[b]++] = a;
        }
    }
};

int main() {
    CompactGraph graph(4, {{0, 1}, {0, 2}, {1, 2}, {2, 3}});
    for (int x : graph.first) cout << x << ' ';         // 0 2 4 7 8
    cout << '\n';
    for (int x : graph.targets) cout << x << ' ';       // 1 2 0 2 0 1 3 2
    cout << '\n';
    for (int i = graph.first[2]; i < graph.first[3]; i++) cout << graph.targets[i] << ' ';   // 0 1 3
}
