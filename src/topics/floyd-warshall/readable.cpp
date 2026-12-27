#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Edge { int from, to, length; };

const int INF = INT_MAX;

// Fills the shortest distances between all nodes. Returns false if there is a negative cycle.
bool floydWarshall(int n, const vector<Edge>& edges, vector<vector<int>>& distance) {
    distance.assign(n, vector<int>(n, INF));
    for (int i = 0; i < n; i++) distance[i][i] = 0;
    for (const Edge& e : edges) distance[e.from][e.to] = min(distance[e.from][e.to], e.length);

    for (int k = 0; k < n; k++) {              // paths may now stop at k
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (distance[i][k] == INF || distance[k][j] == INF) continue;
                distance[i][j] = min(distance[i][j], distance[i][k] + distance[k][j]);
            }
        }
        for (int i = 0; i < n; i++) {
            if (distance[i][i] < 0) return false;   // a way back to itself that is less than 0
        }
    }
    return true;
}

int main() {
    vector<vector<int>> distance;
    floydWarshall(4, {{0, 1, 3}, {1, 2, -1}, {0, 2, 5}, {2, 3, 2}, {3, 0, 4}}, distance);
    for (const auto& row : distance) {
        for (int d : row) cout << d << ' ';
        cout << '\n';
    }
    // 0 3 2 4
    // 5 0 -1 1
    // 6 9 0 2
    // 4 7 6 0
}
