#include <iostream>
#include <vector>
using namespace std;

using Table = vector<vector<bool>>;     // joined[a][b]: is there an edge between a and b?

// Joins exactly the nodes that are not joined in the old graph.
Table swapEdges(const Table& joined) {
    size_t n = joined.size();
    Table other(n, vector<bool>(n));
    for (size_t a = 0; a < n; a++) {
        for (size_t b = 0; b < n; b++) other[a][b] = a != b && !joined[a][b];
    }
    return other;
}

// Tries all groups of nodes. Bit v of a group says whether node v is in it. This part is slow.
unsigned smallestVertexCover(const Table& joined) {
    size_t n = joined.size(), smallest = n;
    unsigned best = (1u << n) - 1;                      // all nodes together are always a cover
    for (unsigned group = 0; group < 1u << n; group++) {
        bool covers = true;
        size_t size = 0;
        for (size_t a = 0; a < n; a++) {
            size += group >> a & 1;
            for (size_t b = 0; b < a; b++) {
                if (joined[a][b] && !(group >> a & 1) && !(group >> b & 1)) covers = false;
            }
        }
        if (covers && size < smallest) {
            smallest = size;
            best = group;
        }
    }
    return best;
}

vector<int> largestClique(const Table& joined) {
    unsigned cover = smallestVertexCover(swapEdges(joined));
    vector<int> clique;
    for (size_t v = 0; v < joined.size(); v++) {
        if (!(cover >> v & 1)) clique.push_back((int)v);
    }
    return clique;
}

int main() {
    // 0 = A, 1 = B, ... 6 = G
    Table joined(7, vector<bool>(7));
    int edges[][2] = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {2, 3}, {1, 4}, {3, 4}, {3, 5}, {2, 6}, {0, 3}};
    for (auto& e : edges) joined[e[0]][e[1]] = joined[e[1]][e[0]] = true;
    for (int v : largestClique(joined)) cout << v << ' ';       // 0 1 2 3
    cout << '\n';
}
