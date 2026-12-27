#include <bitset>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

using Grid = vector<vector<int>>;       // 0 is an empty field

// Keeps the digits of each row, column and block as bits, so that nothing is counted twice.
struct Sudoku {
    Grid& grid;
    int rows[9] = {}, cols[9] = {}, blocks[9] = {};
    vector<pair<int, int>> empty;

    Sudoku(Grid& g) : grid(g) {
        for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) {
            if (grid[r][c]) flip(r, c, 1 << grid[r][c]);
            else empty.push_back({r, c});
        }
    }
    void flip(int r, int c, int bit) {
        rows[r] ^= bit;
        cols[c] ^= bit;
        blocks[r / 3 * 3 + c / 3] ^= bit;
    }
    int freeBits(pair<int, int> f) const {
        return 0b1111111110 & ~(rows[f.first] | cols[f.second] | blocks[f.first / 3 * 3 + f.second / 3]);
    }

    bool solve() {
        if (empty.empty()) return true;
        size_t best = 0, fewest = 10;
        for (size_t i = 0; i < empty.size(); i++) {
            size_t many = bitset<10>(freeBits(empty[i])).count();
            if (many < fewest) {
                fewest = many;
                best = i;
            }
        }
        swap(empty[best], empty.back());
        auto field = empty.back();
        empty.pop_back();
        auto [r, c] = field;
        for (int d = 1, bits = freeBits(field); d <= 9; d++) {
            if (!(bits >> d & 1)) continue;
            grid[r][c] = d;
            flip(r, c, 1 << d);
            if (solve()) return true;
            flip(r, c, 1 << d);
        }
        grid[r][c] = 0;
        empty.push_back(field);
        return false;
    }
};

int main() {
    string puzzle = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
    Grid grid(9, vector<int>(9));
    for (int i = 0; i < 81; i++) grid[i / 9][i % 9] = puzzle[i] - '0';
    cout << Sudoku(grid).solve() << ' ';
    for (int d : grid[0]) cout << d;    // 1 534678912
    cout << '\n';
}
