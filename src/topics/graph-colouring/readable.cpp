#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Colouring {
    const vector<vector<int>>& near;    // the neighbours of each node
    vector<int> colour;                 // 0 means none yet

    bool place(int v, int m) {
        if (v == (int)near.size()) return true;
        int used = v ? *max_element(colour.begin(), colour.begin() + v) : 0;
        for (int c = 1; c <= min(m, used + 1); c++) {       // one new colour is as good as another
            bool free = none_of(near[v].begin(), near[v].end(), [&](int u) { return colour[u] == c; });
            if (!free) continue;
            colour[v] = c;
            if (place(v + 1, m)) return true;
            colour[v] = 0;
        }
        return false;
    }
};

// Returns the colour of each node. The largest one is the number of colours needed.
vector<int> fewestColours(const vector<vector<int>>& near) {
    Colouring c{near, vector<int>(near.size(), 0)};
    for (int m = 1; !c.place(0, m); m++) {}
    return c.colour;
}

int main() {
    vector<vector<int>> near = {{1, 2}, {0, 2, 3, 4}, {0, 1, 4}, {1, 4, 5}, {1, 2, 3, 5}, {3, 4}};
    for (int c : fewestColours(near)) cout << c << ' ';   // 1 2 3 3 1 2
    cout << '\n';
}
