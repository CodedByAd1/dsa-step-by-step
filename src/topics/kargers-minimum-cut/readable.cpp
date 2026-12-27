#include <algorithm>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>
using namespace std;

struct Edge { int a, b; };

int find(const vector<int>& group, int v) {
    while (group[v] != v) v = group[v];
    return v;
}

// Joins groups along random edges until two are left. Returns the edges between them.
vector<Edge> oneRound(int n, vector<Edge> edges, mt19937& randomNumbers) {
    vector<int> group(n);
    iota(group.begin(), group.end(), 0);                // each node is its own group
    shuffle(edges.begin(), edges.end(), randomNumbers);
    int groups = n;
    for (const Edge& e : edges) {
        if (groups == 2) break;
        int a = find(group, e.a), b = find(group, e.b);
        if (a != b) {
            group[b] = a;                               // contract this edge
            groups--;
        }
    }
    vector<Edge> cut;
    for (const Edge& e : edges) {
        if (find(group, e.a) != find(group, e.b)) cut.push_back(e);
    }
    return cut;
}

// The smallest cut of many rounds. It is right with a very high chance.
vector<Edge> minimumCut(int n, const vector<Edge>& edges, int rounds, mt19937& randomNumbers) {
    vector<Edge> best = edges;
    for (int i = 0; i < rounds; i++) {
        vector<Edge> cut = oneRound(n, edges, randomNumbers);
        if (cut.size() < best.size()) best = cut;
    }
    return best;
}

int main() {
    // 0 = A, 1 = B, ... 5 = F
    vector<Edge> edges = {{0, 1}, {0, 2}, {1, 2}, {2, 3}, {3, 4}, {3, 5}, {4, 5}};
    mt19937 randomNumbers(1);
    for (const Edge& e : minimumCut(6, edges, 100, randomNumbers)) cout << e.a << '-' << e.b << '\n';   // 2-3
}
