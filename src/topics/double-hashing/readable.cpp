#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// If a place is taken, jump on by a step that depends on the key.
// Keys must not be negative.
struct HashTable {
    static constexpr int EMPTY = -1;
    static constexpr int DELETED = -2;    // a mark, so that searches go on
    vector<int> places;

    HashTable(int m = 11) : places(m, EMPTY) {}

    // Returns the place of key, or -1, and the first place a new key may use.
    pair<int, int> find(int key) const {
        int m = (int)places.size();
        int free = -1;
        int step = 7 - key % 7;       // from 1 to 7, never 0
        for (int i = 0; i < m; i++) {
            int p = (int)((key + (long long)i * step) % m);
            if (places[p] == key) return {p, free};
            if (places[p] == EMPTY) return {-1, free < 0 ? p : free};
            if (places[p] == DELETED && free < 0) free = p;
        }
        return {-1, free};
    }

    // Returns false if there is no place for key.
    bool insert(int key) {
        auto [found, free] = find(key);
        if (found >= 0) return true;
        if (free < 0) return false;
        places[free] = key;
        return true;
    }

    bool search(int key) const {
        return find(key).first >= 0;
    }

    void erase(int key) {
        int found = find(key).first;
        if (found >= 0) places[found] = DELETED;
    }
};

int main() {
    HashTable table;
    for (int key : {48, 72, 15, 61, 93, 26}) table.insert(key);
    table.erase(15);
    cout << (table.search(26) ? "found" : "missing") << '\n';    // found
    cout << (table.search(15) ? "found" : "missing") << '\n';    // missing
}
