#include <iostream>
#include <vector>
using namespace std;

struct Cuts { int money; vector<int> pieces; };

// prices[i] is the price of a piece of length i + 1, and larger than 0. The rod is as long as the list.
Cuts cutRod(const vector<int>& prices) {
    int n = (int)prices.size();
    vector<int> best(n + 1, 0);
    vector<int> first(n + 1, 0);       // the first piece of the best cut
    for (int j = 1; j <= n; j++) {
        for (int i = 1; i <= j; i++) {
            int total = prices[i - 1] + best[j - i];
            if (total > best[j]) {
                best[j] = total;
                first[j] = i;
            }
        }
    }

    vector<int> pieces;
    for (int left = n; left > 0; left -= first[left]) pieces.push_back(first[left]);
    return {best[n], pieces};
}

int main() {
    Cuts cuts = cutRod({1, 5, 8, 9, 10, 17, 17, 20});
    cout << cuts.money << ':';
    for (int piece : cuts.pieces) cout << ' ' << piece;   // 22: 2 6
}
