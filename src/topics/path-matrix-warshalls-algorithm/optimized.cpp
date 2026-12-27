#include <bitset>
#include <iostream>
#include <vector>
using namespace std;

const int MAX = 1024;                          // the most nodes a graph may have
using Row = bitset<MAX>;

// Same result, but OR works on 64 columns at once.
void pathMatrix(vector<Row>& path) {
    int n = (int)path.size();
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            if (path[i][k]) path[i] |= path[k];   // i reaches k, so i reaches all that k reaches
        }
    }
}

int main() {
    vector<Row> path(4);
    path[0][1] = path[1][2] = path[2][3] = 1;
    pathMatrix(path);
    for (const Row& row : path) {
        for (int j = 0; j < 4; j++) cout << row[j] << ' ';
        cout << '\n';
    }
    // 0 1 1 1
    // 0 0 1 1
    // 0 0 0 1
    // 0 0 0 0
}
