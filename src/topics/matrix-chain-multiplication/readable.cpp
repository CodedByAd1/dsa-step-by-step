#include <climits>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Table = vector<vector<long long>>;
struct Plan { long long cost; string order; };

string writeOrder(const Table& split, int i, int j) {
    if (i == j) return string(1, char('A' + i));
    int k = (int)split[i][j];
    return "(" + writeOrder(split, i, k) + writeOrder(split, k + 1, j) + ")";
}

// Matrix i has sizes[i] rows and sizes[i + 1] columns.
// Returns the fewest multiplications and the order that needs them.
Plan matrixChain(const vector<int>& sizes) {
    int n = (int)sizes.size() - 1;
    Table cost(n, vector<long long>(n, 0));    // cost[i][j] is for the matrices i to j
    Table split = cost;                        // the last multiplication comes after this matrix
    for (int length = 2; length <= n; length++) {
        for (int i = 0; i + length <= n; i++) {
            int j = i + length - 1;
            cost[i][j] = LLONG_MAX;
            for (int k = i; k < j; k++) {
                long long lastStep = 1LL * sizes[i] * sizes[k + 1] * sizes[j + 1];
                long long total = cost[i][k] + cost[k + 1][j] + lastStep;
                if (total < cost[i][j]) {
                    cost[i][j] = total;
                    split[i][j] = k;
                }
            }
        }
    }
    return {cost[0][n - 1], writeOrder(split, 0, n - 1)};
}

int main() {
    Plan plan = matrixChain({40, 20, 30, 10, 30});
    cout << plan.cost << ' ' << plan.order << '\n';   // 26000 ((A(BC))D)
}
