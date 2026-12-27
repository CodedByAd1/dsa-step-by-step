#include <iostream>
#include <vector>
using namespace std;

// Remembers which keys were added, without storing the keys.
struct BloomFilter {
    vector<bool> bits;

    BloomFilter(int size = 16) : bits(size, false) {}

    // Each pair (a, b) makes another hash function. Keys must not be negative.
    vector<int> places(int key) const {
        vector<int> found;
        for (auto [a, b] : vector<pair<long long, long long>>{{3, 7}, {17, 29}, {58, 11}}) {
            found.push_back((int)((a * key + b) % 101 % bits.size()));
        }
        return found;
    }

    void add(int key) {
        for (int p : places(key)) bits[p] = true;
    }

    // "No" is always right. "Yes" only means probably.
    bool check(int key) const {
        for (int p : places(key)) {
            if (!bits[p]) return false;
        }
        return true;
    }
};

int main() {
    BloomFilter seen;
    for (int key : {48, 15, 72}) seen.add(key);
    for (int key : {48, 50, 52}) cout << (seen.check(key) ? "probably " : "no ");
    // probably no probably: the last one is wrong, because 52 was never added
}
