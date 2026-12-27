#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// matrix[a][b] is 1 if there is an edge between a and b.
vector<vector<int>> toMatrix(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> matrix(n, vector<int>(n, 0));
    for (auto [a, b] : edges) {
        matrix[a][b] = 1;
        matrix[b][a] = 1;            // leave this out if edges go one way only
    }
    return matrix;
}

// lists[a] holds the neighbours of a.
vector<vector<int>> toLists(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> lists(n);
    for (auto [a, b] : edges) {
        lists[a].push_back(b);
        lists[b].push_back(a);       // leave this out if edges go one way only
    }
    return lists;
}

int main() {
    vector<pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 2}, {2, 3}};
    for (const auto& row : toMatrix(4, edges)) {
        for (int cell : row) cout << cell << ' ';
        cout << '\n';
    }
    // 0 1 1 0
    // 1 0 1 0
    // 1 1 0 1
    // 0 0 1 0
    vector<vector<int>> lists = toLists(4, edges);
    for (int node = 0; node < 4; node++) {
        cout << node << ':';
        for (int other : lists[node]) cout << ' ' << other;
        cout << '\n';
    }
    // 0: 1 2
    // 1: 0 2
    // 2: 0 1 3
    // 3: 2
}
