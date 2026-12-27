#include <iostream>
#include <vector>
using namespace std;

// Variables are numbers from 1. The literal 3 means "x3", and -3 means "not x3".
using Clause = vector<int>;
struct Node { size_t clause; int literal; };
struct Graph { vector<Node> nodes; vector<vector<bool>> joined; };

// One node for each literal. Joins those of different clauses that can both be true.
Graph toGraph(const vector<Clause>& clauses) {
    Graph g;
    for (size_t i = 0; i < clauses.size(); i++) {
        for (int literal : clauses[i]) g.nodes.push_back({i, literal});
    }
    size_t n = g.nodes.size();
    g.joined.assign(n, vector<bool>(n));
    for (size_t u = 0; u < n; u++) {
        for (size_t v = 0; v < n; v++) {
            g.joined[u][v] = g.nodes[u].clause != g.nodes[v].clause && g.nodes[u].literal != -g.nodes[v].literal;
        }
    }
    return g;
}

// Adds nodes that are joined to all chosen ones, until there are k. This part is slow.
bool findClique(const Graph& g, size_t k, vector<size_t>& chosen, size_t from = 0) {
    if (chosen.size() == k) return true;
    for (size_t v = from; v < g.nodes.size(); v++) {
        bool fits = true;
        for (size_t u : chosen) fits = fits && g.joined[u][v];
        if (!fits) continue;
        chosen.push_back(v);
        if (findClique(g, k, chosen, v + 1)) return true;
        chosen.pop_back();
    }
    return false;
}

// Finds one true literal for each clause. Returns nothing if the formula can never become true.
vector<int> solve(const vector<Clause>& clauses) {
    Graph g = toGraph(clauses);
    vector<size_t> clique;
    vector<int> literals;
    findClique(g, clauses.size(), clique);
    for (size_t v : clique) literals.push_back(g.nodes[v].literal);
    return literals;
}

int main() {
    for (int literal : solve({{1, -2, -3}, {-1, 2, 3}, {1, 2, 3}})) cout << literal << ' ';     // 1 2 1
    cout << '\n' << solve({{1, 2}, {-1, 2}, {1, -2}, {-1, -2}}).size() << '\n';                 // 0
}
