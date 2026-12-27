#include <iostream>
using namespace std;

// Halves n until 1 is left: log n steps.
long long logarithmic(int n) {
    long long steps = 0;
    for (; n > 1; n /= 2) steps++;
    return steps;
}

// One loop: n steps.
long long linear(int n) {
    long long steps = 0;
    for (int i = 0; i < n; i++) steps++;
    return steps;
}

// A halving loop inside a loop: n log n steps.
long long linearithmic(int n) {
    long long steps = 0;
    for (int i = 0; i < n; i++) steps += logarithmic(n);
    return steps;
}

// A loop inside a loop: n * n steps.
long long quadratic(int n) {
    long long steps = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) steps++;
    }
    return steps;
}

// Two calls for one item less: 2^n calls at the bottom.
long long exponential(int n) { return n == 0 ? 1 : exponential(n - 1) + exponential(n - 1); }

int main() {
    for (int n : {4, 8, 16}) {
        cout << n << ' ' << logarithmic(n) << ' ' << linear(n) << ' ' << linearithmic(n) << ' '
             << quadratic(n) << ' ' << exponential(n) << '\n';
    }
    // 4 2 4 8 16 16
    // 8 3 8 24 64 256
    // 16 4 16 64 256 65536
}
