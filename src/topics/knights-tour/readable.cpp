#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

using Field = pair<int, int>;
const vector<Field> jumps = {{-2, 1}, {-1, 2}, {1, 2}, {2, 1}, {2, -1}, {1, -2}, {-1, -2}, {-2, -1}};

struct Tour {
    int n;
    vector<vector<int>> board;          // the number of the move that visits each field

    vector<Field> open(int r, int c) const {
        vector<Field> out;
        for (auto [a, b] : jumps) {
            int x = r + a, y = c + b;
            if (x >= 0 && x < n && y >= 0 && y < n && board[x][y] == 0) out.push_back({x, y});
        }
        return out;
    }

    bool go(int r, int c, int k) {
        board[r][c] = k;
        if (k == n * n) return true;
        // Warnsdorff's rule: first the field from which the fewest ways go on.
        vector<Field> next = open(r, c);
        stable_sort(next.begin(), next.end(), [&](Field a, Field b) { return open(a.first, a.second).size() < open(b.first, b.second).size(); });
        for (auto [a, b] : next)
            if (go(a, b, k + 1)) return true;
        board[r][c] = 0;                // stuck, so take the move back
        return false;
    }
};

int main() {
    Tour tour{5, vector<vector<int>>(5, vector<int>(5, 0))};
    tour.go(0, 0, 1);
    for (auto& row : tour.board) {
        for (int k : row) cout << k << ' ';
        cout << '\n';
    }
}
