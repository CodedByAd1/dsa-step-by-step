#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <vector>
using namespace std;

// Mixes the bits of a number well, so that near keys land far apart.
uint64_t mix(uint64_t x) {
    x += 0x9e3779b97f4a7c15ULL;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
    x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
    return x ^ (x >> 31);
}

// Remembers which keys were added, in about 10 bits for each key.
struct BloomFilter {
    uint64_t size;
    int rounds;
    vector<uint64_t> words;    // 64 bits in one number

    // The best sizes for this many keys and this chance of a wrong yes.
    BloomFilter(int keys, double wrong = 0.01) {
        size = max<uint64_t>(64, (uint64_t)ceil(-keys * log(wrong) / (log(2) * log(2))));
        rounds = max(1, (int)lround((double)size / max(1, keys) * log(2)));
        words.assign(size / 64 + 1, 0);
    }

    // Two good hashes make all the places.
    void add(uint64_t key) {
        uint64_t place = mix(key), step = mix(~key) | 1;
        for (int i = 0; i < rounds; i++, place += step) words[place % size / 64] |= 1ULL << (place % size % 64);
    }

    // "No" is always right. "Yes" only means probably.
    bool check(uint64_t key) const {
        uint64_t place = mix(key), step = mix(~key) | 1;
        for (int i = 0; i < rounds; i++, place += step) {
            if (!(words[place % size / 64] >> (place % size % 64) & 1)) return false;
        }
        return true;
    }
};

int main() {
    BloomFilter seen(1000);
    for (int key = 0; key < 1000; key++) seen.add(key);
    int kept = 0, wrong = 0;
    for (int key = 0; key < 1000; key++) kept += seen.check(key);
    for (int key = 1000; key < 11000; key++) wrong += seen.check(key);
    cout << kept << '\n';                                    // 1000, it never forgets
    cout << (wrong < 300 ? "few wrong" : "many wrong") << '\n';    // few wrong, about 100 of 10000
}
