#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

using Table = vector<vector<int>>;

// An edge becomes a road of length 1. A missing edge becomes one of length 2.
Table toRoads(int n, const vector<pair<int, int>>& edges) {
    Table length(n, vector<int>(n, 2));
    for (auto [a, b] : edges) length[a][b] = length[b][a] = 1;
    return length;
}

int around(const vector<int>& tour, const Table& length) {
    int sum = length[tour.back()][tour[0]];
    for (size_t i = 1; i < tour.size(); i++) sum += length[tour[i - 1]][tour[i]];
    return sum;
}

// Tries all orders of the towns. This part is slow.
vector<int> shortestTour(const Table& length) {
    vector<int> tour(length.size());
    iota(tour.begin(), tour.end(), 0);
    vector<int> best = tour;
    while (next_permutation(tour.begin() + 1, tour.end())) {
        if (around(tour, length) < around(best, length)) best = tour;
    }
    return best;
}

// Returns the cycle for a graph with at least 3 nodes, or nothing.
vector<int> hamiltonianCycle(int n, const vector<pair<int, int>>& edges) {
    Table length = toRoads(n, edges);
    vector<int> tour = shortestTour(length);
    return around(tour, length) == n ? tour : vector<int>();
}

int main() {
    // 0 = A, 1 = B, ... 5 = F
    vector<pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 3}, {2, 4}, {3, 4}, {3, 5}, {1, 5}, {2, 5}};
    for (int v : hamiltonianCycle(6, edges)) cout << v << ' ';                              // 0 1 5 3 4 2
    cout << '\n' << hamiltonianCycle(4, {{0, 1}, {0, 2}, {0, 3}, {1, 2}}).size() << '\n';   // 0
}
