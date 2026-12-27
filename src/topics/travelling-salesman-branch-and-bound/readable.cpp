#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

using Table = vector<vector<int>>;
const int INF = 1'000'000'000;          // no road

// Subtracts the smallest number from each row and each column. Returns their sum.
int reduceTable(Table& table) {
    int n = table.size(), total = 0;
    for (auto& row : table) {
        int low = *min_element(row.begin(), row.end());
        if (low == INF) continue;
        for (int& v : row) if (v != INF) v -= low;
        total += low;
    }
    for (int j = 0; j < n; j++) {
        int low = INF;
        for (auto& row : table) low = min(low, row[j]);
        if (low == INF) continue;
        for (auto& row : table) if (row[j] != INF) row[j] -= low;
        total += low;
    }
    return total;
}

struct Node {
    int bound;
    vector<int> visited;
    Table table;
    // The smallest bound comes first, and then the longest way.
    bool operator<(const Node& other) const {
        return bound != other.bound ? bound > other.bound : visited.size() < other.visited.size();
    }
};

// way[a][b] is the length from town a to town b, or INF. The trip starts at town 0.
pair<int, vector<int>> shortestTrip(const Table& way) {
    int n = way.size(), best = INF;
    vector<int> trip;
    Table table = way;
    for (int a = 0; a < n; a++) table[a][a] = INF;
    int first = reduceTable(table);
    priority_queue<Node> open;
    open.push({first, {0}, table});
    while (!open.empty()) {
        Node node = open.top();
        open.pop();
        if (node.bound >= best) break;               // no open node can be better
        int a = node.visited.back();
        if ((int)node.visited.size() == n) {
            if (node.table[a][0] != INF && node.bound + node.table[a][0] < best) {
                best = node.bound + node.table[a][0];
                trip = node.visited;
                trip.push_back(0);
            }
            continue;
        }
        for (int b = 1; b < n; b++) {
            int road = node.table[a][b];             // INF as well if b was visited
            if (road == INF) continue;
            Node kid{node.bound + road, node.visited, node.table};
            kid.visited.push_back(b);
            fill(kid.table[a].begin(), kid.table[a].end(), INF);         // a was left
            for (auto& row : kid.table) row[b] = INF;                    // b was entered
            if ((int)kid.visited.size() < n) kid.table[b][0] = INF;      // do not go home yet
            kid.bound += reduceTable(kid.table);
            if (kid.bound < best) open.push(kid);
        }
    }
    return {best, trip};
}

int main() {
    auto [length, trip] = shortestTrip({{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}});
    cout << length << ':';              // 80: 0 2 3 1 0
    for (int town : trip) cout << ' ' << town;
    cout << '\n';
}
