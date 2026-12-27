#include <iostream>
#include <vector>
using namespace std;

using Graph = vector<vector<int>>;

void firstSearch(const Graph& graph, int u, vector<bool>& marked, vector<int>& finished) {
    marked[u] = true;
    for (int v : graph[u]) {
        if (!marked[v]) firstSearch(graph, v, marked, finished);
    }
    finished.push_back(u);
}

void secondSearch(const Graph& turned, int u, int count, vector<int>& number) {
    number[u] = count;
    for (int v : turned[u]) {
        if (number[v] == 0) secondSearch(turned, v, count, number);
    }
}

// Gives every node the number of its component. The first component is 1.
vector<int> strongComponents(const Graph& graph) {
    int n = (int)graph.size();
    vector<bool> marked(n, false);
    vector<int> finished;
    for (int u = 0; u < n; u++) {
        if (!marked[u]) firstSearch(graph, u, marked, finished);
    }

    Graph turned(n);                           // the same graph with all edges turned round
    for (int u = 0; u < n; u++) {
        for (int v : graph[u]) turned[v].push_back(u);
    }

    vector<int> number(n, 0);
    int count = 0;
    for (int i = n - 1; i >= 0; i--) {         // the last finished node first
        if (number[finished[i]] == 0) secondSearch(turned, finished[i], ++count, number);
    }
    return number;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    for (int k : strongComponents({{1}, {2}, {0, 3}, {4}, {3}})) cout << k << ' ';   // 1 1 1 2 2
}
