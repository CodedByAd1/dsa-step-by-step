#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Item { double weight, value; };

// Returns the best value. Items may be cut, and a part is worth its share.
double fractionalKnapsack(vector<Item> items, double size) {
    sort(items.begin(), items.end(), [](const Item& a, const Item& b) {
        return a.value / a.weight > b.value / b.weight;   // best value for 1 kg first
    });
    double total = 0;
    for (const Item& item : items) {
        double part = min(item.weight, size);             // all of it, or as much as still fits
        total += part * item.value / item.weight;
        size -= part;
    }
    return total;
}

int main() {
    cout << fractionalKnapsack({{10, 60}, {20, 100}, {30, 120}}, 50) << '\n';   // 240
}
