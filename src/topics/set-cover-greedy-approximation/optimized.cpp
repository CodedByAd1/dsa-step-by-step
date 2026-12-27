#include <algorithm>
#include <iostream>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;

// Like the simple version, but each number is counted only once for each set.
vector<int> setCover(const vector<set<int>>& sets) {
    unordered_map<int, vector<int>> holders;            // the sets that hold each number
    vector<int> fresh;
    for (size_t i = 0; i < sets.size(); i++) {
        for (int number : sets[i]) holders[number].push_back((int)i);
        fresh.push_back((int)sets[i].size());
    }
    unordered_set<int> covered;
    vector<int> chosen;
    while (covered.size() < holders.size()) {
        int best = (int)(max_element(fresh.begin(), fresh.end()) - fresh.begin());
        chosen.push_back(best);
        for (int number : sets[best]) {
            if (!covered.insert(number).second) continue;
            for (int i : holders[number]) fresh[i]--;   // this number is not new for them any more
        }
    }
    return chosen;
}

int main() {
    for (int i : setCover({{1, 2, 3, 4}, {5, 6, 7, 8}, {2, 3, 4, 5, 6, 7}, {1, 8}})) cout << i << ' ';     // 2 3
    cout << '\n';
    for (int i : setCover({{1, 2}, {3, 4}, {5, 6}, {1, 3, 5}, {2, 4, 6}})) cout << i << ' ';               // 3 4
    cout << '\n';
}
