#include <climits>
#include <iostream>
#include <vector>
using namespace std;

// Same result in O(n³). Adds one row at a time, and never writes into the table.
// A cell counts as zero if cost[r][c] == rowPrice[r] + columnPrice[c].
vector<int> hungarian(const vector<vector<int>>& cost) {
    int n = (int)cost.size();
    vector<int> rowPrice(n, 0), columnPrice(n + 1, 0);
    vector<int> rowOf(n + 1, -1);              // column n is an extra one, where each new row starts

    for (int newRow = 0; newRow < n; newRow++) {
        rowOf[n] = newRow;
        int column = n;
        vector<int> gap(n, INT_MAX), cameFrom(n, n);   // how far each open column is from having a zero
        vector<bool> closed(n + 1, false);
        while (rowOf[column] != -1) {
            closed[column] = true;
            int r = rowOf[column], nearest = -1;
            for (int c = 0; c < n; c++) {
                if (closed[c]) continue;
                int here = cost[r][c] - rowPrice[r] - columnPrice[c];
                if (here < gap[c]) {
                    gap[c] = here;
                    cameFrom[c] = column;
                }
                if (nearest == -1 || gap[c] < gap[nearest]) nearest = c;
            }
            int step = gap[nearest];
            for (int c = 0; c <= n; c++) {
                if (closed[c]) {
                    rowPrice[rowOf[c]] += step;
                    columnPrice[c] -= step;
                } else if (c < n) {
                    gap[c] -= step;
                }
            }
            column = nearest;
        }
        while (column != n) {                  // move the rows along the path that was found
            rowOf[column] = rowOf[cameFrom[column]];
            column = cameFrom[column];
        }
        rowOf[n] = -1;
    }

    vector<int> chosen(n);
    for (int c = 0; c < n; c++) chosen[rowOf[c]] = c;
    return chosen;
}

int main() {
    vector<vector<int>> cost = {{8, 4, 7}, {5, 2, 3}, {9, 4, 8}};
    vector<int> chosen = hungarian(cost);
    int total = 0;
    for (int r = 0; r < 3; r++) {
        cout << chosen[r] << ' ';              // 0 2 1
        total += cost[r][chosen[r]];
    }
    cout << '\n' << total << '\n';             // 15
}
