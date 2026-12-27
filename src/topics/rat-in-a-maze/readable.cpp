#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

struct Maze {
    vector<string> rows;                // # is a wall, . is free
    vector<vector<bool>> visited;
    vector<pair<int, int>> way;

    bool walk(int r, int c) {
        int n = rows.size(), m = rows[0].size();
        if (r < 0 || r >= n || c < 0 || c >= m || rows[r][c] == '#' || visited[r][c]) return false;
        visited[r][c] = true;
        way.push_back({r, c});
        if (r == n - 1 && c == m - 1) return true;
        if (walk(r + 1, c) || walk(r, c + 1) || walk(r - 1, c) || walk(r, c - 1)) return true;
        way.pop_back();                 // a dead end, so go back
        return false;
    }
};

// Returns the fields from the top left corner to the bottom right one, or an empty list.
vector<pair<int, int>> solveMaze(const vector<string>& rows) {
    Maze maze{rows, vector<vector<bool>>(rows.size(), vector<bool>(rows[0].size(), false)), {}};
    maze.walk(0, 0);
    return maze.way;
}

int main() {
    for (auto [r, c] : solveMaze({"..#", "#..", "..."})) cout << r << ',' << c << ' ';   // 0,0 0,1 1,1 2,1 2,2
    cout << '\n';
}
