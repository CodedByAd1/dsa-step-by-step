#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>
using namespace std;

// Largest things first. A tree finds the first bin with enough room in O(log n).
vector<vector<int>> firstFitDecreasing(vector<int> sizes, int capacity) {
    sort(sizes.begin(), sizes.end(), greater<int>());
    size_t leaves = 1;
    while (leaves < sizes.size()) leaves *= 2;
    vector<int> room(2 * leaves, capacity);         // the most free room below each node
    vector<vector<int>> bins(leaves);
    for (int size : sizes) {
        size_t node = 1;
        while (node < leaves) {
            node *= 2;                              // go left, if some bin there has enough room
            if (room[node] < size) node++;
        }
        bins[node - leaves].push_back(size);
        room[node] -= size;
        while (node > 1) {
            node /= 2;
            room[node] = max(room[2 * node], room[2 * node + 1]);
        }
    }
    while (!bins.empty() && bins.back().empty()) bins.pop_back();
    return bins;
}

int main() {
    for (const auto& things : firstFitDecreasing({3, 3, 3, 7, 7, 7}, 10)) {
        for (int size : things) cout << size << ' ';
        cout << "| ";
    }
    cout << '\n';                                   // 7 3 | 7 3 | 7 3 |
}
