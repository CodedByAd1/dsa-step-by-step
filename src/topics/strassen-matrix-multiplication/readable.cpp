#include <iostream>
#include <vector>
using namespace std;

using Matrix = vector<vector<int>>;

// x + sign * y
Matrix add(const Matrix& x, const Matrix& y, int sign = 1) {
    Matrix sum = x;
    for (size_t r = 0; r < x.size(); r++) {
        for (size_t c = 0; c < x.size(); c++) sum[r][c] += sign * y[r][c];
    }
    return sum;
}

// One quarter of m, starting at this row and column.
Matrix quarter(const Matrix& m, int row, int column) {
    int half = (int)m.size() / 2;
    Matrix q(half, vector<int>(half));
    for (int r = 0; r < half; r++) {
        for (int c = 0; c < half; c++) q[r][c] = m[row + r][column + c];
    }
    return q;
}

// Writes a quarter back to its place.
void place(Matrix& m, const Matrix& q, int row, int column) {
    for (size_t r = 0; r < q.size(); r++) {
        for (size_t c = 0; c < q.size(); c++) m[row + r][column + c] = q[r][c];
    }
}

// Both matrices are square, and their size is 1, 2, 4, 8 and so on.
Matrix strassen(const Matrix& a, const Matrix& b) {
    int n = (int)a.size(), half = n / 2;
    if (n == 1) return {{a[0][0] * b[0][0]}};
    Matrix a11 = quarter(a, 0, 0), a12 = quarter(a, 0, half), a21 = quarter(a, half, 0), a22 = quarter(a, half, half);
    Matrix b11 = quarter(b, 0, 0), b12 = quarter(b, 0, half), b21 = quarter(b, half, 0), b22 = quarter(b, half, half);

    Matrix m1 = strassen(add(a11, a22), add(b11, b22));
    Matrix m2 = strassen(add(a21, a22), b11);
    Matrix m3 = strassen(a11, add(b12, b22, -1));
    Matrix m4 = strassen(a22, add(b21, b11, -1));
    Matrix m5 = strassen(add(a11, a12), b22);
    Matrix m6 = strassen(add(a21, a11, -1), add(b11, b12));
    Matrix m7 = strassen(add(a12, a22, -1), add(b21, b22));

    Matrix c(n, vector<int>(n));
    place(c, add(add(add(m1, m4), m5, -1), m7), 0, 0);
    place(c, add(m3, m5), 0, half);
    place(c, add(m2, m4), half, 0);
    place(c, add(add(add(m1, m2, -1), m3), m6), half, half);
    return c;
}

int main() {
    Matrix c = strassen({{1, 2}, {3, 4}}, {{5, 6}, {7, 8}});
    for (const auto& row : c) {
        for (int value : row) cout << value << ' ';
        cout << '\n';
    }
    // 19 22
    // 43 50
}
