#include <iostream>
#include <vector>
using namespace std;

// Gives every node the number of its component. The first component is 1.
vector<int> components(const vector<vector<int>>& graph) {
    int n = (int)graph.size(), count = 0;
    vector<int> number(n, 0);                  // 0 means "no number yet"
    for (int s = 0; s < n; s++) {
        if (number[s]) continue;
        number[s] = ++count;                   // s lies in a part we have not seen
        vector<int> stack = {s};
        while (!stack.empty()) {
            int u = stack.back();
            stack.pop_back();
            for (int v : graph[u]) {
                if (number[v]) continue;
                number[v] = count;
                stack.push_back(v);
            }
        }
    }
    return number;
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D, 4 = E
    vector<vector<int>> graph = {{1}, {0}, {3}, {2}, {}};
    for (int k : components(graph)) cout << k << ' ';   // 1 1 2 2 3
}
