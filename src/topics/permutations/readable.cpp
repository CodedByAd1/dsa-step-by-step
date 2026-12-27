#include <iostream>
#include <string>
#include <vector>
using namespace std;

void fill(const string& items, string& row, vector<bool>& used, vector<string>& found) {
    if (row.size() == items.size()) {
        found.push_back(row);
        return;
    }
    for (size_t i = 0; i < items.size(); i++) {
        if (used[i]) continue;
        used[i] = true;
        row.push_back(items[i]);
        fill(items, row, used, found);
        row.pop_back();                 // take it out again
        used[i] = false;
    }
}

// Returns every order of the items.
vector<string> permutations(const string& items) {
    vector<string> found;
    vector<bool> used(items.size(), false);
    string row;
    fill(items, row, used, found);
    return found;
}

int main() {
    for (const string& p : permutations("ABC")) cout << p << ' ';   // ABC ACB BAC BCA CAB CBA
    cout << '\n';
}
