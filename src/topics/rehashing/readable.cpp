#include <iostream>
#include <vector>
using namespace std;

bool isPrime(int n) {
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return n > 1;
}

// Linear probing in a table that grows before it gets too full.
// Keys must not be negative.
struct HashTable {
    static constexpr int EMPTY = -1;
    vector<int> places = vector<int>(5, EMPTY);
    int count = 0;

    // Returns the place of key, or the empty place where it belongs.
    int spot(int key) const {
        int m = (int)places.size();
        int p = key % m;
        while (places[p] != EMPTY && places[p] != key) p = (p + 1) % m;
        return p;
    }

    void insert(int key) {
        if (search(key)) return;
        if ((count + 1) / (double)places.size() > 0.7) rehash();
        places[spot(key)] = key;
        count++;
    }

    void rehash() {
        vector<int> old = places;
        int size = 2 * (int)old.size();
        while (!isPrime(size)) size++;
        places.assign(size, EMPTY);
        for (int key : old) {
            if (key != EMPTY) places[spot(key)] = key;    // the place depends on the new size
        }
    }

    bool search(int key) const {
        return places[spot(key)] == key;
    }
};

int main() {
    HashTable table;
    for (int key : {37, 12, 22, 48}) {
        table.insert(key);
        cout << table.places.size() << ' ';               // 5 5 5 11
    }
    cout << (table.search(48) ? "found" : "missing") << ' ';     // found
    cout << (table.search(15) ? "found" : "missing") << '\n';    // missing
}
