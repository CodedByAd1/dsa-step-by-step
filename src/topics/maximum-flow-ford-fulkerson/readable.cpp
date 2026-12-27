#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Edge { int from, to, capacity; };
using Matrix = vector<vector<int>>;

// Sends up to `amount` from u to the sink along one path. Returns how much arrived.
int send(Matrix& space, int u, int sink, int amount, vector<bool>& marked) {
    if (u == sink) return amount;
    marked[u] = true;
    for (int v = 0; v < (int)space.size(); v++) {
        if (marked[v] || space[u][v] == 0) continue;
        int sent = send(space, v, sink, min(amount, space[u][v]), marked);
        if (sent > 0) {
            space[u][v] -= sent;
            space[v][u] += sent;               // this much can be taken back later
            return sent;
        }
    }
    return 0;
}

// How much can flow from source to sink. Nodes are numbered from 0.
int maxFlow(int n, const vector<Edge>& edges, int source, int sink) {
    Matrix space(n, vector<int>(n, 0));        // space[u][v]: how much more can go from u to v
    for (const Edge& e : edges) space[e.from][e.to] += e.capacity;

    int total = 0;
    while (true) {
        vector<bool> marked(n, false);
        int sent = send(space, source, sink, INT_MAX, marked);
        if (sent == 0) return total;
        total += sent;
    }
}

int main() {
    cout << maxFlow(4, {{0, 1, 8}, {0, 2, 5}, {1, 2, 4}, {1, 3, 3}, {2, 3, 9}}, 0, 3) << '\n';   // 12
}
