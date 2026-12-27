#include <algorithm>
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

const int SMALL = 64;   // below this size the standard method is faster

Matrix standard(const Matrix& a, const Matrix& b) {
    int n = (int)a.size();
    Matrix c(n, vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int k = 0; k < n; k++) {
            for (int j = 0; j < n; j++) c[i][j] += a[i][k] * b[k][j];
        }
    }
    return c;
}

Matrix strassen(const Matrix& a, const Matrix& b) {
    int n = (int)a.size(), half = n / 2;
    if (n <= SMALL) return standard(a, b);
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

// Works for any shape: both matrices are filled up with zeros to a square that can be halved.
Matrix multiply(Matrix a, Matrix b) {
    size_t rows = a.size(), columns = b[0].size(), size = 1;
    while (size < max({a.size(), b.size(), columns})) size *= 2;
    for (Matrix* m : {&a, &b}) {
        m->resize(size);
        for (auto& row : *m) row.resize(size, 0);
    }
    Matrix c = strassen(a, b);
    c.resize(rows);
    for (auto& row : c) row.resize(columns);
    return c;
}

int main() {
    Matrix c = multiply({{1, 2, 3}, {4, 5, 6}}, {{7, 1}, {2, 0}, {3, 5}});
    for (const auto& row : c) {
        for (int value : row) cout << value << ' ';
        cout << '\n';
    }
    // 20 16
    // 56 34
}
