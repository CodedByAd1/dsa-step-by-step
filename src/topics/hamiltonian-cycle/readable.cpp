#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct RoundTrip {
    const vector<vector<int>>& near;    // the neighbours of each node
    int start;
    vector<int> way;
    vector<bool> used;

    bool extend() {
        int v = way.back(), n = near.size();
        if ((int)way.size() == n)       // is there an edge back?
            return n > 2 && find(near[v].begin(), near[v].end(), start) != near[v].end();
        for (int u : near[v]) {
            if (used[u]) continue;
            way.push_back(u);
            used[u] = true;
            if (extend()) return true;
            used[u] = false;            // it led nowhere
            way.pop_back();
        }
        return false;
    }
};

// Returns a round trip through all nodes, or an empty list.
vector<int> hamiltonianCycle(const vector<vector<int>>& near, int start = 0) {
    RoundTrip trip{near, start, {start}, vector<bool>(near.size(), false)};
    trip.used[start] = true;
    if (!trip.extend()) return {};
    trip.way.push_back(start);
    return trip.way;
}

int main() {
    vector<vector<int>> near = {{1, 2}, {0, 2, 3, 4}, {0, 1, 3, 5}, {1, 2, 4, 5}, {1, 3}, {2, 3}};
    for (int v : hamiltonianCycle(near)) cout << v << ' ';   // 0 1 4 3 5 2 0
    cout << '\n';
}
