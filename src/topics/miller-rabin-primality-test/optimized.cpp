#include <iostream>
using namespace std;

using Number = unsigned long long;

// Multiplies two 64-bit numbers with room for 128 bits. __int128 works in GCC and Clang.
Number times(Number a, Number b, Number n) { return (unsigned __int128)a * b % n; }

Number power(Number a, Number e, Number n) {
    Number result = 1;
    for (; e > 0; e /= 2) {
        if (e % 2 == 1) result = times(result, a, n);
        a = times(a, a, n);
    }
    return result;
}

bool passes(Number a, Number n, int s, Number d) {
    Number x = power(a, d, n);
    if (x == 1 || x == n - 1) return true;
    for (int i = 1; i < s; i++) {
        x = times(x, x, n);
        if (x == n - 1) return true;
    }
    return false;
}

// Always right for every 64-bit number, without any random numbers.
bool isPrime(Number n) {
    const Number witnesses[] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37};
    if (n < 2) return false;
    for (Number p : witnesses) {        // sorts out most numbers at once
        if (n % p == 0) return n == p;
    }
    int s = 0;
    Number d = n - 1;
    while (d % 2 == 0) {
        d /= 2;
        s++;
    }
    for (Number a : witnesses) {
        if (!passes(a, n, s, d)) return false;
    }
    return true;
}

int main() {
    cout << boolalpha << isPrime(561) << '\n';          // false
    cout << isPrime(7919) << '\n';                      // true
    cout << isPrime((1ULL << 61) - 1) << '\n';          // true
}
