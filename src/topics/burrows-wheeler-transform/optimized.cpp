#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Sorts only the starting places, not whole copies of the text.
string transform(string text) {
    text += '$';
    int n = text.size();
    vector<int> order(n), rank(text.begin(), text.end()), fresh(n);
    iota(order.begin(), order.end(), 0);
    for (int length = 1; length < 2 * n; length *= 2) {   // sorted by their first `length` letters
        auto key = [&](int i) { return make_pair(rank[i], rank[(i + length) % n]); };
        sort(order.begin(), order.end(), [&](int a, int b) { return key(a) < key(b); });
        fresh[order[0]] = 0;
        for (int k = 1; k < n; k++) fresh[order[k]] = fresh[order[k - 1]] + (key(order[k]) != key(order[k - 1]));
        rank = fresh;
    }
    string last;
    for (int i : order) last += text[(i + n - 1) % n];    // the letter before each place
    return last;
}

int main() {
    cout << transform("BANANA") << '\n';   // ANNB$AA
}
