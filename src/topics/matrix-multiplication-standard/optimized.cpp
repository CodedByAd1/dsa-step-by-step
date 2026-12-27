#include <iostream>
#include <vector>
using namespace std;

using Matrix = vector<vector<int>>;

// The same work, but the loops over j and k have changed places.
// Now every row is read from left to right, as memory stores it.
Matrix multiply(const Matrix& a, const Matrix& b) {
    int m = (int)a.size(), n = (int)b.size(), p = (int)b[0].size();
    Matrix c(m, vector<int>(p, 0));
    for (int i = 0; i < m; i++) {
        for (int k = 0; k < n; k++) {
            int value = a[i][k];
            if (value == 0) continue;       // a zero adds nothing
            for (int j = 0; j < p; j++) {
                c[i][j] += value * b[k][j];
            }
        }
    }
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
