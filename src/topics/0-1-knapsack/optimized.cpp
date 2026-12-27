#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Item { int weight, value; };

// Returns only the best value, keeping one row instead of the whole table.
int bestValue(const vector<Item>& items, int size) {
    vector<int> row(size + 1, 0);
    for (const Item& item : items) {
        // From large bags to small ones, so that no item is used twice.
        for (int w = size; w >= item.weight; w--) {
            row[w] = max(row[w], row[w - item.weight] + item.value);
        }
    }
    return row[size];
}

int main() {
    cout << bestValue({{2, 12}, {1, 10}, {3, 20}, {2, 15}}, 5) << '\n';   // 37
}
