#include <iostream>
#include <vector>
using namespace std;

using Matrix = vector<vector<int>>;

// Puts a 1 wherever there is a path from row to column. `path` is a copy of the given matrix.
Matrix pathMatrix(Matrix path) {
    int n = (int)path.size();
    for (int k = 0; k < n; k++) {              // paths may now go through k
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (path[i][k] && path[k][j]) path[i][j] = 1;
            }
        }
    }
    return path;
}

int main() {
    Matrix matrix = {
        {0, 1, 0, 0},
        {0, 0, 1, 0},
        {0, 0, 0, 1},
        {0, 0, 0, 0},
    };
    for (const auto& row : pathMatrix(matrix)) {
        for (int cell : row) cout << cell << ' ';
        cout << '\n';
    }
    // 0 1 1 1
    // 0 0 1 1
    // 0 0 0 1
    // 0 0 0 0
}
