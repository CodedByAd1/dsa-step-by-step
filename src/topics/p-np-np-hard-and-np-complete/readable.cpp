#include <iostream>
#include <vector>
using namespace std;

// Quick: do the chosen numbers add up to the target?
// Bit i of `chosen` says whether numbers[i] is taken.
bool check(const vector<int>& numbers, long long target, unsigned long long chosen) {
    long long sum = 0;
    for (size_t i = 0; i < numbers.size(); i++) {
        if (chosen >> i & 1) sum += numbers[i];
    }
    return sum == target;
}

// Slow: tries all 2^n groups of up to 62 numbers. Returns the right one, or -1.
long long solve(const vector<int>& numbers, long long target) {
    for (long long chosen = 0; chosen < 1LL << numbers.size(); chosen++) {
        if (check(numbers, target, chosen)) return chosen;
    }
    return -1;
}

int main() {
    vector<int> numbers = {3, 34, 4, 12, 5, 2};
    long long chosen = solve(numbers, 9);
    for (size_t i = 0; i < numbers.size(); i++) {
        if (chosen >> i & 1) cout << numbers[i] << ' ';     // 4 5
    }
    cout << '\n' << solve(numbers, 30) << '\n';             // -1: no group adds up to 30
}
