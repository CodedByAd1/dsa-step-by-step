#include <iostream>
#include <vector>
using namespace std;

// Linear probing that leaves no marks when a key is deleted.
// Keys must not be negative.
struct HashTable {
    static constexpr int EMPTY = -1;
    vector<int> places;
    int count = 0;

    HashTable(int m = 11) : places(m, EMPTY) {}

    // Returns the place of key, or the empty place where it belongs.
    int spot(int key) const {
        int m = (int)places.size();
        int p = key % m;
        while (places[p] != EMPTY && places[p] != key) {
            if (++p == m) p = 0;             // faster than another %
        }
        return p;
    }

    // Returns false if there is no place for key.
    bool insert(int key) {
        int p = spot(key);
        if (places[p] == EMPTY) {
            if (count == (int)places.size() - 1) return false;    // one place stays empty, so every search ends
            places[p] = key;
            count++;
        }
        return true;
    }

    bool search(int key) const {
        return places[spot(key)] == key;
    }

    void erase(int key) {
        int m = (int)places.size();
        int gap = spot(key);
        if (places[gap] == EMPTY) return;
        count--;
        // Close the gap: move back every later key that may stand there.
        // No marks pile up, so searches stay short.
        for (int p = (gap + 1) % m; places[p] != EMPTY; p = (p + 1) % m) {
            int home = places[p] % m;
            if ((p - home + m) % m >= (p - gap + m) % m) {
                places[gap] = places[p];
                gap = p;
            }
        }
        places[gap] = EMPTY;
    }
};

int main() {
    HashTable table;
    for (int key : {48, 72, 15, 61, 93, 26}) table.insert(key);
    table.erase(15);
    cout << (table.search(26) ? "found" : "missing") << '\n';    // found
    cout << (table.search(15) ? "found" : "missing") << '\n';    // missing
}
