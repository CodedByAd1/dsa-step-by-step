#include <iostream>
#include <utility>
#include <vector>
using namespace std;

bool isPrime(int n) {
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return n > 1;
}

// Two tables. Every key has one place in each, and is in one of them.
// Keys must not be negative.
struct HashTable {
    static constexpr int EMPTY = -1;
    vector<int> tables[2];
    int count = 0;

    HashTable(int m = 11) {
        for (auto& table : tables) table.assign(m, EMPTY);
    }

    int place(int key, int side) const {
        int m = (int)tables[0].size();
        return side == 0 ? key % m : key / m % m;
    }

    bool search(int key) const {
        return tables[0][place(key, 0)] == key || tables[1][place(key, 1)] == key;
    }

    void insert(int key) {
        if (search(key)) return;
        count++;
        int homeless = settle(key);
        if (homeless != EMPTY) grow(homeless);
    }

    // Puts key in. Returns EMPTY, or the key that found no place.
    int settle(int key) {
        int side = 0;
        for (int i = 0; i < 2 * count; i++) {
            swap(key, tables[side][place(key, side)]);    // move in, and throw out whoever lives there
            if (key == EMPTY) return EMPTY;
            side = 1 - side;                              // the other key goes to its other place
        }
        return key;
    }

    // The keys go round in a circle, so start again with more room.
    void grow(int homeless) {
        vector<int> keys = {homeless};
        for (auto& table : tables)
            for (int key : table)
                if (key != EMPTY) keys.push_back(key);
        int m = (int)tables[0].size();
        while (homeless != EMPTY) {
            do m++; while (!isPrime(m));
            for (auto& table : tables) table.assign(m, EMPTY);
            for (int key : keys) {
                homeless = settle(key);
                if (homeless != EMPTY) break;
            }
        }
    }

    void erase(int key) {
        for (int side : {0, 1}) {
            int& home = tables[side][place(key, side)];
            if (home == key) {
                home = EMPTY;
                count--;
            }
        }
    }
};

int main() {
    HashTable table;
    for (int key : {28, 93, 98, 16, 5, 87}) table.insert(key);
    table.erase(98);
    cout << (table.search(28) ? "found" : "missing") << '\n';    // found
    cout << (table.search(98) ? "found" : "missing") << '\n';    // missing
}
