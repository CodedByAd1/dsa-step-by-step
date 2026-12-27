#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

using Edges = vector<pair<char, char>>;

// The nodes that share an edge with this node.
string neighbours(const Edges& edges, char node) {
    string found;
    for (auto [a, b] : edges) {
        if (a == node) found += b;
        else if (b == node) found += a;
    }
    return found;
}

// Counts the ends of edges at this node. A loop has both of its ends there.
int degree(const Edges& edges, char node) {
    int count = 0;
    for (auto [a, b] : edges) count += (a == node) + (b == node);
    return count;
}

int outDegree(const Edges& arrows, char node) {
    int count = 0;
    for (auto [a, b] : arrows) count += (a == node);
    return count;
}

int inDegree(const Edges& arrows, char node) {
    int count = 0;
    for (auto [a, b] : arrows) count += (b == node);
    return count;
}

// A path follows edges and visits no node twice.
bool isPath(const Edges& edges, const string& walk) {
    for (size_t i = 0; i < walk.size(); i++) {
        if (walk.find(walk[i], i + 1) != string::npos) return false;
        if (i > 0 && neighbours(edges, walk[i - 1]).find(walk[i]) == string::npos) return false;
    }
    return true;
}

// Checks that every node can be reached from the first one.
bool isConnected(const Edges& edges, const string& nodes) {
    string reached(1, nodes[0]);
    for (size_t i = 0; i < reached.size(); i++) {    // reached grows while we go through it
        for (char other : neighbours(edges, reached[i])) {
            if (reached.find(other) == string::npos) reached += other;
        }
    }
    return reached.size() == nodes.size();
}

int main() {
    Edges edges = {{'A', 'B'}, {'A', 'C'}, {'B', 'C'}, {'C', 'D'}};
    cout << neighbours(edges, 'C') << '\n';                              // ABD
    cout << degree(edges, 'C') << '\n';                                  // 3
    cout << inDegree(edges, 'C') << ' ' << outDegree(edges, 'C') << '\n';  // 2 1
    cout << isPath(edges, "ABCD") << '\n';                               // 1
    cout << isConnected(edges, "ABCD") << '\n';                          // 1
}
