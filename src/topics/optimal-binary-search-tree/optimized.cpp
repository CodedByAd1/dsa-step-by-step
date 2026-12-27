#include <climits>
#include <iostream>
#include <vector>
using namespace std;

// Knuth's shortcut: the best root of i..j lies between the best roots of i..j-1 and i+1..j.
long long fewestLooks(const vector<int>& hits, vector<int> misses = {}) {
    int n = (int)hits.size();
    misses.resize(n + 1, 0);
    vector<vector<long long>> cost(n + 1, vector<long long>(n + 1, 0)), total = cost;
    vector<vector<int>> root(n + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= n; i++) {
        total[i][i] = misses[i];
        for (int j = i + 1; j <= n; j++) total[i][j] = total[i][j - 1] + hits[j - 1] + misses[j];
    }
    for (int i = 0; i < n; i++) {
        cost[i][i + 1] = total[i][i + 1];
        root[i][i + 1] = i;
    }
    for (int length = 2; length <= n; length++) {
        for (int i = 0; i + length <= n; i++) {
            int j = i + length;
            long long best = LLONG_MAX;
            for (int r = root[i][j - 1]; r <= root[i + 1][j]; r++) {   // only these roots
                long long looks = cost[i][r] + cost[r + 1][j];
                if (looks < best) {
                    best = looks;
                    root[i][j] = r;
                }
            }
            cost[i][j] = best + total[i][j];
        }
    }
    return cost[0][n];
}

int main() {
    cout << fewestLooks({4, 2, 6, 3}) << '\n';   // 26
}
