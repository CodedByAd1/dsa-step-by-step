#include <iostream>
#include <queue>
#include <vector>
using namespace std;

class HopcroftKarp {
    const vector<vector<int>>& fits;           // fits[a] lists everybody on the right that a fits with
    vector<int> level;
    int last = -1;                             // the level that first reaches a free b

    // Searches from all free a at once. Returns true if a free b can be reached.
    bool findLevels() {
        queue<int> waiting;
        level.assign(fits.size(), -1);
        for (int a = 0; a < (int)fits.size(); a++) {
            if (rightOf[a] != -1) continue;
            level[a] = 0;
            waiting.push(a);
        }
        last = -1;
        while (!waiting.empty()) {
            int a = waiting.front();
            waiting.pop();
            if (last != -1 && level[a] > last) break;
            for (int b : fits[a]) {
                int other = leftOf[b];
                if (other == -1) {
                    last = level[a];
                } else if (level[other] == -1) {
                    level[other] = level[a] + 1;
                    waiting.push(other);
                }
            }
        }
        return last != -1;
    }

    // Finds somebody for a, going up one level with each step.
    bool find(int a) {
        for (int b : fits[a]) {
            int other = leftOf[b];
            // Only the shortest paths count in this phase.
            if (other == -1 ? level[a] == last : level[other] == level[a] + 1 && find(other)) {
                rightOf[a] = b;
                leftOf[b] = a;
                return true;
            }
        }
        level[a] = -1;                         // a dead end, do not come here again
        return false;
    }

public:
    vector<int> rightOf, leftOf;               // the partner of each a and each b, or -1

    HopcroftKarp(const vector<vector<int>>& graph, int rightSize)
        : fits(graph), rightOf(graph.size(), -1), leftOf(rightSize, -1) {
        while (findLevels()) {
            for (int a = 0; a < (int)fits.size(); a++) {
                if (rightOf[a] == -1) find(a);
            }
        }
    }
};

int main() {
    // Left: 0 = A, 1 = B, 2 = C. Right: 0, 1, 2.
    vector<vector<int>> fits = {{0, 1}, {0}, {1, 2}};
    HopcroftKarp matching(fits, 3);
    for (int a = 0; a < 3; a++) cout << a << '-' << matching.rightOf[a] << ' ';   // 0-1 1-0 2-2
}
