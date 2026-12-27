#include <iostream>
#include <random>
#include <vector>
using namespace std;

const long long P = 2147483647;    // a prime larger than every key
mt19937_64 dice(random_device{}());

struct Rule {
    long long a = 1, b = 0;
    int m = 1;

    static Rule random(int m) {
        return {uniform_int_distribution<long long>(1, P - 1)(dice), uniform_int_distribution<long long>(0, P - 1)(dice), m};
    }
    int operator()(int key) const { return (int)((a * key + b) % P % m); }
};

struct Group {
    Rule rule;
    vector<int> table;
};

// For keys that never change. No two keys share a place.
// Keys must be different, and must not be negative.
struct PerfectHash {
    static constexpr int EMPTY = -1;
    Rule first;
    vector<Group> groups;

    PerfectHash(const vector<int>& keys) {
        int n = max(1, (int)keys.size());
        vector<vector<int>> parts;
        size_t squares;
        // First level: any rule that spreads the keys well enough.
        do {
            first = Rule::random(n);
            parts.assign(n, {});
            for (int key : keys) parts[first(key)].push_back(key);
            squares = 0;
            for (auto& part : parts) squares += part.size() * part.size();
        } while (squares >= 4 * (size_t)n);
        // Second level: a table of s * s places for a group of s keys.
        for (auto& part : parts) groups.push_back(build(part));
    }

    static Group build(const vector<int>& keys) {
        int m = (int)(keys.size() * keys.size());
        Group group;
        bool good = keys.empty();
        while (!good) {
            group = {Rule::random(m), vector<int>(m, EMPTY)};
            good = true;
            for (int key : keys) {
                int& place = group.table[group.rule(key)];
                if (place != EMPTY) good = false;    // a collision, so try another rule
                place = key;
            }
        }
        return group;
    }

    bool search(int key) const {
        const Group& group = groups[first(key)];
        return !group.table.empty() && group.table[group.rule(key)] == key;
    }
};

int main() {
    PerfectHash table({48, 72, 15, 61, 93, 26, 37});
    cout << (table.search(26) ? "found" : "missing") << '\n';    // found
    cout << (table.search(50) ? "found" : "missing") << '\n';    // missing
}
