#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

using Table = vector<vector<int>>;

bool find(const Table& table, int r, vector<int>& rowOf, vector<bool>& asked) {
    for (int c = 0; c < (int)table.size(); c++) {
        if (table[r][c] != 0 || asked[c]) continue;
        asked[c] = true;
        if (rowOf[c] == -1 || find(table, rowOf[c], rowOf, asked)) {
            rowOf[c] = r;
            return true;
        }
    }
    return false;
}

// Chooses as many zeros as possible, no two in one row or column. Returns true if every row has one.
bool matchZeros(const Table& table, vector<int>& rowOf, vector<int>& openRows) {
    int n = (int)table.size();
    rowOf.assign(n, -1);
    openRows.clear();
    for (int r = 0; r < n; r++) {
        vector<bool> asked(n, false);
        if (!find(table, r, rowOf, asked)) openRows.push_back(r);
    }
    return openRows.empty();
}

// The column chosen for each row, so that the total cost is as small as possible.
vector<int> hungarian(Table table) {
    int n = (int)table.size();
    for (auto& row : table) {
        int least = *min_element(row.begin(), row.end());
        for (int& value : row) value -= least;
    }
    for (int c = 0; c < n; c++) {
        int least = INT_MAX;
        for (int r = 0; r < n; r++) least = min(least, table[r][c]);
        for (int r = 0; r < n; r++) table[r][c] -= least;
    }

    vector<int> rowOf, openRows;
    while (!matchZeros(table, rowOf, openRows)) {
        // Cover all zeros with as few lines as possible.
        vector<bool> rowLine(n, true), columnLine(n, false);
        for (size_t i = 0; i < openRows.size(); i++) {     // openRows grows while we go through it
            int r = openRows[i];
            rowLine[r] = false;
            for (int c = 0; c < n; c++) {
                if (table[r][c] != 0 || columnLine[c]) continue;
                columnLine[c] = true;
                openRows.push_back(rowOf[c]);
            }
        }
        int least = INT_MAX;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (!rowLine[r] && !columnLine[c]) least = min(least, table[r][c]);
            }
        }
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < n; c++) {
                if (!rowLine[r] && !columnLine[c]) table[r][c] -= least;   // no line: subtract
                if (rowLine[r] && columnLine[c]) table[r][c] += least;     // two lines cross: add
            }
        }
    }

    vector<int> chosen(n);
    for (int c = 0; c < n; c++) chosen[rowOf[c]] = c;
    return chosen;
}

int main() {
    Table cost = {{8, 4, 7}, {5, 2, 3}, {9, 4, 8}};
    vector<int> chosen = hungarian(cost);
    int total = 0;
    for (int r = 0; r < 3; r++) {
        cout << chosen[r] << ' ';              // 0 2 1
        total += cost[r][chosen[r]];
    }
    cout << '\n' << total << '\n';             // 15
}
