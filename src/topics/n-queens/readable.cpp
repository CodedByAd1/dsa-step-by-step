#include <cstdlib>
#include <iostream>
#include <vector>
using namespace std;

bool safe(const vector<int>& queens, int col) {
    int row = queens.size();
    for (int r = 0; r < row; r++)
        if (queens[r] == col || abs(queens[r] - col) == row - r) return false;
    return true;
}

// queens holds the column of the queen in each row.
bool place(int n, vector<int>& queens) {
    if ((int)queens.size() == n) return true;
    for (int col = 0; col < n; col++) {
        if (!safe(queens, col)) continue;
        queens.push_back(col);
        if (place(n, queens)) return true;
        queens.pop_back();              // it led nowhere, so take it back
    }
    return false;
}

int main() {
    vector<int> queens;
    if (place(4, queens))
        for (int col : queens) cout << col << ' ';   // 1 3 0 2
    cout << '\n';
}
