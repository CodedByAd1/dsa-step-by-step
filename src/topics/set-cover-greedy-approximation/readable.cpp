#include <iostream>
#include <set>
#include <vector>
using namespace std;

// Chooses sets that hold all numbers together. Returns the places of the chosen sets.
vector<int> setCover(const vector<set<int>>& sets) {
    set<int> missing;
    for (const auto& s : sets) missing.insert(s.begin(), s.end());

    vector<int> chosen;
    while (!missing.empty()) {
        int best = 0, most = 0;
        for (size_t i = 0; i < sets.size(); i++) {
            int fresh = 0;
            for (int number : sets[i]) fresh += (int)missing.count(number);
            if (fresh > most) {
                most = fresh;
                best = (int)i;
            }
        }
        chosen.push_back(best);
        for (int number : sets[best]) missing.erase(number);
    }
    return chosen;
}

int main() {
    for (int i : setCover({{1, 2, 3, 4}, {5, 6, 7, 8}, {2, 3, 4, 5, 6, 7}, {1, 8}})) cout << i << ' ';     // 2 3
    cout << '\n';
    for (int i : setCover({{1, 2}, {3, 4}, {5, 6}, {1, 3, 5}, {2, 4, 6}})) cout << i << ' ';               // 3 4
    cout << '\n';
}
