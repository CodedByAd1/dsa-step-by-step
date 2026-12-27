#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>
using namespace std;

using Coins = vector<int>;

// Divide and conquer: cuts the amount in two, and solves both parts.
Coins divide(const Coins& coins, int amount) {
    if (count(coins.begin(), coins.end(), amount)) return {amount};
    Coins best;
    for (int left = 1; left <= amount / 2; left++) {
        Coins both = divide(coins, left), other = divide(coins, amount - left);
        both.insert(both.end(), other.begin(), other.end());
        if (best.empty() || both.size() < best.size()) best = both;
    }
    return best;
}

// Always takes the largest coin that fits. This is quick, but not always the best.
Coins greedy(Coins coins, int amount) {
    Coins used;
    sort(coins.begin(), coins.end(), std::greater<int>());
    for (int coin : coins) {
        for (; amount >= coin; amount -= coin) used.push_back(coin);
    }
    return used;
}

// Solves each amount once, from small to large, and looks up the smaller ones.
Coins dynamic(const Coins& coins, int amount) {
    vector<Coins> best(amount + 1);
    for (int a = 1; a <= amount; a++) {
        for (int coin : coins) {
            if (coin > a || (!best[a].empty() && best[a - coin].size() + 1 >= best[a].size())) continue;
            best[a] = best[a - coin];
            best[a].push_back(coin);
        }
    }
    return best[amount];
}

// Tries each coin, goes on, and comes back. Gives up a way that cannot be better.
void backtrack(const Coins& coins, int amount, size_t from, Coins& used, Coins& best) {
    if (amount == 0) {
        best = used;
        return;
    }
    if (!best.empty() && used.size() + 1 >= best.size()) return;
    for (size_t i = from; i < coins.size(); i++) {
        if (coins[i] > amount) continue;
        used.push_back(coins[i]);
        backtrack(coins, amount - coins[i], i, used, best);
        used.pop_back();
    }
}

void print(const Coins& used) {
    for (int coin : used) cout << coin << ' ';
    cout << '\n';
}

int main() {
    Coins coins = {4, 3, 1}, used, best;    // coin 1 must be there, so that every amount can be paid
    print(divide(coins, 6));                // 3 3
    print(greedy(coins, 6));                // 4 1 1: not the best
    print(dynamic(coins, 6));               // 3 3
    backtrack(coins, 6, 0, used, best);
    print(best);                            // 3 3
}
