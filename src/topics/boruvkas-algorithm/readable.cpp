#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

// The edges of a minimum spanning tree. Nodes are numbered from 0.
vector<Edge> boruvka(int n, const vector<Edge>& edges) {
    vector<int> group(n);
    iota(group.begin(), group.end(), 0);       // every node is a group of its own
    vector<Edge> tree;
    while (true) {
        // For each group, the number of its shortest edge that leads out.
        // Of two equal edges the first one wins. Otherwise a cycle could close.
        vector<int> shortest(n, -1);
        for (int i = 0; i < (int)edges.size(); i++) {
            int a = group[edges[i].from], b = group[edges[i].to];
            if (a == b) continue;
            for (int g : {a, b}) {
                if (shortest[g] == -1 || edges[i].length < edges[shortest[g]].length) shortest[g] = i;
            }
        }

        size_t before = tree.size();
        for (int i : shortest) {
            if (i == -1) continue;
            int old = group[edges[i].from], now = group[edges[i].to];
            if (old == now) continue;          // both groups chose this edge
            for (int& g : group) {
                if (g == old) g = now;
            }
            tree.push_back(edges[i]);
        }
        if (tree.size() == before) return tree;
    }
}

int main() {
    int total = 0;
    for (const Edge& e : boruvka(4, {{0, 1, 7}, {0, 2, 3}, {1, 2, 4}, {1, 3, 2}, {2, 3, 6}})) {
        cout << e.from << '-' << e.to << ' ';  // 0-2 1-3 1-2
        total += e.length;
    }
    cout << '\n' << total << '\n';             // 9
}
