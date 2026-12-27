#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Grid = vector<vector<int>>;       // 0 is an empty field

vector<int> fitting(const Grid& grid, int r, int c) {
    vector<bool> taken(10, false);
    for (int i = 0; i < 9; i++) {
        taken[grid[r][i]] = taken[grid[i][c]] = true;
        taken[grid[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3]] = true;
    }
    vector<int> digits;
    for (int d = 1; d <= 9; d++) if (!taken[d]) digits.push_back(d);
    return digits;
}

// Fills the zeros. Returns false if there is no solution.
bool solve(Grid& grid) {
    int row = -1, col = -1;
    vector<int> digits;
    for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) {
        if (grid[r][c] != 0) continue;
        vector<int> fit = fitting(grid, r, c);
        if (row < 0 || fit.size() < digits.size()) {        // the field with the fewest digits
            row = r;
            col = c;
            digits = fit;
        }
    }
    if (row < 0) return true;
    for (int digit : digits) {
        grid[row][col] = digit;
        if (solve(grid)) return true;
    }
    grid[row][col] = 0;                 // no digit worked, so go back
    return false;
}

int main() {
    string puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
    Grid grid(9, vector<int>(9));
    for (int i = 0; i < 81; i++) grid[i / 9][i % 9] = puzzle[i] - '0';
    cout << solve(grid) << ' ';
    for (int d : grid[0]) cout << d;    // 1 534678912
    cout << '\n';
}
