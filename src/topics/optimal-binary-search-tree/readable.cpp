#include <climits>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Plan {
    long long looks;            // for all searches together
    vector<vector<int>> root;   // root[i][j] is the best root for the keys i to j - 1
};

// hits[i] is how often key i is searched for.
// misses[i] is how often a search ends in the gap before key i. The last one is the gap after all keys.
Plan optimalTree(const vector<int>& hits, vector<int> misses = {}) {
    int n = (int)hits.size();
    misses.resize(n + 1, 0);
    // cost[i][j] is for the keys from i up to, but not including, j.
    vector<vector<long long>> cost(n + 1, vector<long long>(n + 1, 0));
    vector<vector<int>> root(n + 1, vector<int>(n + 1, 0));
    for (int length = 1; length <= n; length++) {
        for (int i = 0; i + length <= n; i++) {
            int j = i + length;
            // All these searches look at the root.
            long long total = accumulate(hits.begin() + i, hits.begin() + j, 0LL)
                            + accumulate(misses.begin() + i, misses.begin() + j + 1, 0LL);
            cost[i][j] = LLONG_MAX;
            for (int r = i; r < j; r++) {
                long long looks = cost[i][r] + cost[r + 1][j] + total;
                if (looks < cost[i][j]) {
                    cost[i][j] = looks;
                    root[i][j] = r;
                }
            }
        }
    }
    return {cost[0][n], root};
}

// Prints each key before its left and its right part.
void print(const Plan& plan, int i, int j) {
    if (i == j) return;
    int r = plan.root[i][j];
    cout << ' ' << r;
    print(plan, i, r);
    print(plan, r + 1, j);
}

int main() {
    vector<int> hits = {4, 2, 6, 3};
    Plan plan = optimalTree(hits);
    cout << plan.looks << ':';
    print(plan, 0, (int)hits.size());   // 26: 2 0 1 3
}
