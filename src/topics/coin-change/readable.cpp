#include <iostream>
#include <vector>
using namespace std;

struct Payment { bool possible; vector<int> coins; };

// The fewest coins that add up to amount.
Payment coinChange(const vector<int>& coins, int amount) {
    const int INF = amount + 1;            // more coins than are ever needed
    vector<int> fewest(amount + 1, INF);
    vector<int> last(amount + 1, 0);       // the last coin of the best way to pay
    fewest[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int coin : coins) {
            if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
                fewest[a] = fewest[a - coin] + 1;
                last[a] = coin;
            }
        }
    }
    if (fewest[amount] == INF) return {false, {}};

    vector<int> paid;
    for (int left = amount; left > 0; left -= last[left]) paid.push_back(last[left]);
    return {true, paid};
}

int main() {
    for (int coin : coinChange({1, 5, 6}, 10).coins) cout << coin << ' ';              // 5 5
    cout << (coinChange({4, 7}, 9).possible ? "possible" : "impossible") << '\n';      // impossible
}
