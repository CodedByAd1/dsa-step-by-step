#include <iostream>
#include <random>
#include <vector>
using namespace std;

const long long P = 2147483647;    // a prime larger than every key
mt19937_64 dice(random_device{}());

// A rule chosen at random. Any two keys collide with a chance of at most 1 / m.
struct UniversalHash {
    long long a, b;
    int m;

    UniversalHash(int m) : m(m) {
        a = uniform_int_distribution<long long>(1, P - 1)(dice);
        b = uniform_int_distribution<long long>(0, P - 1)(dice);
    }

    // Keys must be from 0 to P - 1.
    int operator()(long long key) const {
        return (int)((a * key + b) % P % m);
    }
};

// Counts the pairs of keys that share a place.
template <class Rule>
int collisions(const vector<int>& keys, Rule place) {
    int pairs = 0;
    for (size_t i = 0; i < keys.size(); i++)
        for (size_t j = 0; j < i; j++) pairs += place(keys[i]) == place(keys[j]);
    return pairs;
}

int main() {
    vector<int> keys;
    for (int i = 1; i <= 8; i++) keys.push_back(11 * i);                      // the worst keys for key % 11
    cout << collisions(keys, [](int key) { return key % 11; }) << '\n';       // 28, every pair
    double sum = 0;
    for (int t = 0; t < 2000; t++) sum += collisions(keys, UniversalHash(11));
    cout << (sum / 2000 < 4 ? "few" : "many") << '\n';                        // few, the average is about 2.5
}
