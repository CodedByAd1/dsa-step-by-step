#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// A walk that uses every edge once. Empty if there is none. Nodes are numbered from 0.
vector<int> eulerWalk(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> touching(n);           // the edges at each node, by their number
    for (int i = 0; i < (int)edges.size(); i++) {
        touching[edges[i].first].push_back(i);
        touching[edges[i].second].push_back(i);
    }

    vector<int> odd;
    for (int u = 0; u < n; u++) {
        if (touching[u].size() % 2 == 1) odd.push_back(u);
    }
    if (odd.size() > 2 || edges.empty()) return {};

    vector<bool> used(edges.size(), false);
    vector<int> stack = {odd.empty() ? edges[0].first : odd[0]};   // the walk that is not finished yet
    vector<int> walk;
    while (!stack.empty()) {
        int u = stack.back();
        while (!touching[u].empty() && used[touching[u].back()]) {
            touching[u].pop_back();            // this edge was used from its other end
        }
        if (touching[u].empty()) {
            walk.push_back(u);                 // no way on, so u is next from the back
            stack.pop_back();
        } else {
            int i = touching[u].back();
            used[i] = true;
            stack.push_back(edges[i].first == u ? edges[i].second : edges[i].first);
        }
    }
    if (walk.size() != edges.size() + 1) return {};   // edges in a separate part were never reached
    reverse(walk.begin(), walk.end());
    return walk;
}

int main() {
    // A house: a square with a roof and both diagonals.
    vector<pair<int, int>> house = {{0, 1}, {0, 3}, {0, 4}, {1, 2}, {1, 3}, {1, 4}, {2, 3}, {3, 4}};
    for (int u : eulerWalk(5, house)) cout << u << ' ';               // 0 4 3 2 1 3 0 1 4
    cout << '\n' << eulerWalk(4, {{0, 1}, {0, 2}, {0, 3}}).size();    // 0
}
