#include <iostream>
#include <vector>
using namespace std;

// For T(n) = a*T(n/b) + work(n): the sum of the work on each level. n is a power of b.
vector<long long> levels(int a, int b, long long (*work)(long long), long long n) {
    vector<long long> sums;
    for (long long calls = 1;; calls *= a, n /= b) {    // a times more calls, each b times smaller
        sums.push_back(calls * work(n));
        if (n == 1) return sums;
    }
}

long long linear(long long n) { return n; }
long long square(long long n) { return n * n; }

int main() {
    for (long long sum : levels(2, 2, linear, 16)) cout << sum << ' ';      // 16 16 16 16 16
    cout << '\n';
    for (long long sum : levels(3, 2, linear, 16)) cout << sum << ' ';      // 16 24 36 54 81
    cout << '\n';
    for (long long sum : levels(2, 2, square, 16)) cout << sum << ' ';      // 256 128 64 32 16
    cout << '\n';
}
