#include <algorithm>
#include <iostream>
#include <memory>
#include <vector>
using namespace std;

struct Bucket {
    int depth;                       // how many bits all its keys share
    vector<int> keys;
};

// Keys must not be negative.
struct ExtendibleHash {
    static constexpr int ROOM = 3;       // keys in one bucket
    static constexpr int DEEPEST = 20;   // after that a bucket may hold more
    int depth = 1;                   // how many bits the index looks at
    vector<shared_ptr<Bucket>> index = {make_shared<Bucket>(Bucket{1, {}}), make_shared<Bucket>(Bucket{1, {}})};

    shared_ptr<Bucket> bucket(int key) const {
        return index[key % (1 << depth)];    // the last bits of key
    }

    bool search(int key) const {
        auto home = bucket(key);
        return count(home->keys.begin(), home->keys.end(), key) > 0;
    }

    void insert(int key) {
        if (search(key)) return;
        while ((int)bucket(key)->keys.size() >= ROOM && bucket(key)->depth < DEEPEST) split(bucket(key));
        bucket(key)->keys.push_back(key);
    }

    void split(shared_ptr<Bucket> full) {
        if (full->depth == depth) {
            vector<shared_ptr<Bucket>> same = index;
            index.insert(index.end(), same.begin(), same.end());    // both halves point to the same buckets
            depth++;
        }
        int bit = full->depth;                                      // the next bit tells the halves apart
        shared_ptr<Bucket> halves[] = {make_shared<Bucket>(Bucket{bit + 1, {}}), make_shared<Bucket>(Bucket{bit + 1, {}})};
        for (int key : full->keys) halves[(key >> bit) & 1]->keys.push_back(key);
        for (size_t i = 0; i < index.size(); i++) {
            if (index[i] == full) index[i] = halves[(i >> bit) & 1];
        }
    }
};

int main() {
    ExtendibleHash table;
    for (int key : {12, 5, 30, 48, 26}) table.insert(key);
    for (auto& bucket : table.index) {
        cout << "| ";
        for (int key : bucket->keys) cout << key << ' ';
    }
    cout << "|\n";                                                  // | 12 48 | 5 | 30 26 | 5 |
    cout << (table.search(48) ? "found" : "missing") << '\n';       // found
    cout << (table.search(50) ? "found" : "missing") << '\n';       // missing
}
