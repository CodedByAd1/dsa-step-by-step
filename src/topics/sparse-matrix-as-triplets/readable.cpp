#include <iostream>
#include <vector>
using namespace std;

using Matrix = vector<vector<int>>;
struct Triplet { int row, column, value; };
struct Sparse { int rows, columns; vector<Triplet> triplets; };

// Keeps the size, and one triplet for each number that is not 0.
Sparse toTriplets(const Matrix& matrix) {
    Sparse sparse{(int)matrix.size(), (int)matrix[0].size(), {}};
    for (int r = 0; r < sparse.rows; r++) {
        for (int c = 0; c < sparse.columns; c++) {
            if (matrix[r][c] != 0) sparse.triplets.push_back({r, c, matrix[r][c]});
        }
    }
    return sparse;
}

Matrix toMatrix(const Sparse& sparse) {
    Matrix matrix(sparse.rows, vector<int>(sparse.columns, 0));
    for (const Triplet& t : sparse.triplets) matrix[t.row][t.column] = t.value;
    return matrix;
}

int main() {
    Matrix matrix = {{0, 0, 3, 0},
                     {4, 0, 0, 0},
                     {0, 5, 0, 6}};
    Sparse sparse = toTriplets(matrix);
    for (const Triplet& t : sparse.triplets) {
        cout << t.row << ' ' << t.column << ' ' << t.value << '\n';   // 0 2 3, 1 0 4, 2 1 5, 2 3 6
    }
    cout << boolalpha << (toMatrix(sparse) == matrix) << '\n';        // true
}
