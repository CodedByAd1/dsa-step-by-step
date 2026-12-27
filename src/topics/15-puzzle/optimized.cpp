#include <algorithm>
#include <array>
#include <cstdlib>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// IDA*: searches deeper and deeper, and keeps only the current way in memory.
struct Puzzle {
    array<int, 16> board;               // 0 is the gap
    vector<int> tiles;

    // How many moves are needed at least: rows plus columns from each tile to its goal.
    int distance() const {
        int sum = 0;
        for (int i = 0; i < 16; i++) {
            if (board[i] == 0) continue;
            int goal = board[i] - 1;
            sum += abs(i / 4 - goal / 4) + abs(i % 4 - goal % 4);
        }
        return sum;
    }

    // Returns 0 if it is solved with `left` or fewer moves, or else how many moves were missing.
    int search(int gap, int left, int cameFrom) {
        int need = distance();
        if (need == 0) return 0;
        if (need > left) return need - left;
        int least = 1'000'000;
        const pair<int, int> sides[] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
        for (auto [dr, dc] : sides) {
            int r = gap / 4 + dr, c = gap % 4 + dc, place = r * 4 + c;
            if (r < 0 || r > 3 || c < 0 || c > 3 || place == cameFrom) continue;
            swap(board[gap], board[place]);
            tiles.push_back(board[gap]);
            int missing = search(place, left - 1, gap);
            if (missing == 0) return 0;
            tiles.pop_back();
            swap(board[gap], board[place]);
            least = min(least, missing);
        }
        return least;
    }

    vector<int> solve() {
        int gap = find(board.begin(), board.end(), 0) - board.begin();
        for (int limit = 0;;) {
            int missing = search(gap, limit, -1);
            if (missing == 0) return tiles;
            limit += missing;
        }
    }
};

int main() {
    Puzzle puzzle{{1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 7, 11, 13, 14, 15, 12}, {}};
    for (int tile : puzzle.solve()) cout << tile << ' ';   // 7 11 12
    cout << '\n';
}
