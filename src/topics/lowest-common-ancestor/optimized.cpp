#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Answers many questions about one tree. Each answer takes only O(log n) steps.
struct Ancestors {
    vector<int> depth;
    vector<vector<int>> up;              // up[k][v] is the node 2^k levels above v, or the root

    // parent[v] is the parent of node v. Node 0 is the root, and parents come before children.
    Ancestors(vector<int> parent) : depth(parent.size(), 0) {
        int n = int(parent.size());
        parent[0] = 0;
        for (int v = 1; v < n; v++) depth[v] = depth[parent[v]] + 1;
        up.push_back(parent);
        while ((1 << up.size()) < n) {
            const vector<int> half = up.back();
            vector<int> jump(n);
            for (int v = 0; v < n; v++) jump[v] = half[half[v]];
            up.push_back(jump);
        }
    }

    int lca(int a, int b) const {
        if (depth[a] < depth[b]) swap(a, b);
        int difference = depth[a] - depth[b];
        for (int k = 0; k < int(up.size()); k++) {           // climb it in jumps of 1, 2, 4, ...
            if (difference >> k & 1) a = up[k][a];
        }
        if (a == b) return a;
        for (int k = int(up.size()) - 1; k >= 0; k--) {      // large jumps first, while they do not meet
            if (up[k][a] != up[k][b]) {
                a = up[k][a];
                b = up[k][b];
            }
        }
        return up[0][a];
    }
};

int main() {
    string names = "ABCDEF";
    Ancestors tree({-1, 0, 0, 1, 1, 3});
    cout << names[tree.lca(5, 4)] << '\n';           // B
    cout << names[tree.lca(5, 2)] << '\n';           // A
}
