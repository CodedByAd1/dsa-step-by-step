#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Item { int weight, value; };
struct Bag { int value; vector<int> chosen; };

Bag knapsack(const vector<Item>& items, int size) {
    int n = (int)items.size();
    // table[i][w] is the best value with the first i items in a bag of size w.
    vector<vector<int>> table(n + 1, vector<int>(size + 1, 0));
    for (int i = 1; i <= n; i++) {
        const Item& item = items[i - 1];
        for (int w = 0; w <= size; w++) {
            table[i][w] = table[i - 1][w];                               // leave item i out
            if (item.weight <= w) {
                int take = table[i - 1][w - item.weight] + item.value;   // or take it
                table[i][w] = max(table[i][w], take);
            }
        }
    }

    // Walk back: where a value differs from the one above, the item was taken.
    vector<int> chosen;
    for (int i = n, w = size; i > 0; i--) {
        if (table[i][w] != table[i - 1][w]) {
            chosen.push_back(i - 1);
            w -= items[i - 1].weight;
        }
    }
    reverse(chosen.begin(), chosen.end());
    return {table[n][size], chosen};
}

int main() {
    Bag bag = knapsack({{2, 12}, {1, 10}, {3, 20}, {2, 15}}, 5);
    cout << bag.value << ':';
    for (int i : bag.chosen) cout << ' ' << i;   // 37: 0 1 3
}
