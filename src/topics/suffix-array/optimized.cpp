#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Sorts by 1, 2, 4, 8 ... letters. Each round uses the ranks of the round before.
vector<int> suffixArray(const string& text) {
    int n = text.size();
    vector<int> order(n), rank(text.begin(), text.end()), fresh(n);
    iota(order.begin(), order.end(), 0);
    for (int k = 1; n > 0; k *= 2) {
        auto pairOf = [&](int i) { return make_pair(rank[i], i + k < n ? rank[i + k] : -1); };
        sort(order.begin(), order.end(), [&](int a, int b) { return pairOf(a) < pairOf(b); });
        fresh[order[0]] = 0;
        for (int i = 1; i < n; i++) fresh[order[i]] = fresh[order[i - 1]] + (pairOf(order[i]) != pairOf(order[i - 1]));
        rank = fresh;
        if (rank[order[n - 1]] == n - 1) break;     // every suffix has its own rank
    }
    return order;
}

int main() {
    for (int start : suffixArray("BANANA")) cout << start << ' ';   // 5 3 1 0 4 2
    cout << '\n';
}
