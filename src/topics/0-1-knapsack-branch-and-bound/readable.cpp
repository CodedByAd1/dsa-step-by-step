#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Item { int weight, value; };
struct Node {
    double bound;
    int level, weight, value;
    vector<int> taken;
    bool operator<(const Node& other) const { return bound < other.bound; }   // the highest bound comes first
};

// The most that can be reached if the rest of the bag may be filled with pieces.
double bound(const vector<Item>& items, const vector<int>& order, int size, int level, int weight, int value) {
    double sum = value;
    for (size_t k = level; k < order.size(); k++) {
        const Item& item = items[order[k]];
        if (weight + item.weight > size) return sum + (size - weight) * (double)item.value / item.weight;
        weight += item.weight;
        sum += item.value;
    }
    return sum;
}

// Returns the best value and the chosen items.
pair<int, vector<int>> knapsack(const vector<Item>& items, int size) {
    int n = items.size(), best = 0;
    vector<int> order(n), chosen;
    for (int i = 0; i < n; i++) order[i] = i;
    sort(order.begin(), order.end(), [&](int a, int b) { return items[a].value * items[b].weight > items[b].value * items[a].weight; });

    priority_queue<Node> open;
    open.push({bound(items, order, size, 0, 0, 0), 0, 0, 0, {}});
    while (!open.empty()) {
        Node node = open.top();
        open.pop();
        if (node.bound <= best || node.level == n) break;    // no open node can be better
        int i = order[node.level];
        for (bool take : {true, false}) {
            Node kid = node;
            kid.level++;
            if (take) {
                kid.weight += items[i].weight;
                kid.value += items[i].value;
                kid.taken.push_back(i);
            }
            if (kid.weight > size) continue;                 // too heavy
            if (kid.value > best) {
                best = kid.value;
                chosen = kid.taken;
            }
            kid.bound = bound(items, order, size, kid.level, kid.weight, kid.value);
            if (kid.bound > best) open.push(kid);
        }
    }
    sort(chosen.begin(), chosen.end());
    return {best, chosen};
}

int main() {
    auto [best, chosen] = knapsack({{2, 12}, {1, 10}, {3, 20}, {2, 15}}, 5);
    cout << best << ':';                       // 37: 0 1 3
    for (int i : chosen) cout << ' ' << i;
    cout << '\n';
}
