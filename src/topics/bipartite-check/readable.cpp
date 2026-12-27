#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// Gives every node the colour 0 or 1. Returns false if two colours are not enough.
bool twoColours(const vector<vector<int>>& graph, vector<int>& colour) {
    colour.assign(graph.size(), -1);           // -1 means "no colour yet"
    for (int s = 0; s < (int)graph.size(); s++) {   // the graph may have several parts
        if (colour[s] != -1) continue;
        colour[s] = 0;
        queue<int> waiting;
        waiting.push(s);
        while (!waiting.empty()) {
            int u = waiting.front();
            waiting.pop();
            for (int v : graph[u]) {
                if (colour[v] == -1) {
                    colour[v] = 1 - colour[u];
                    waiting.push(v);
                } else if (colour[v] == colour[u]) {
                    return false;              // an edge between two nodes of one colour
                }
            }
        }
    }
    return true;
}

int main() {
    vector<int> colour;
    cout << boolalpha;
    cout << twoColours({{1, 3}, {0, 2}, {1, 3}, {0, 2}}, colour) << '\n';   // true
    for (int c : colour) cout << c << ' ';                                  // 0 1 0 1
    cout << '\n' << twoColours({{1, 2}, {0, 2}, {0, 1}}, colour) << '\n';   // false
}
