#include <iostream>
#include <random>
using namespace std;

long long power(long long a, long long e, long long n) {
    long long result = 1;
    for (a %= n; e > 0; e /= 2) {
        if (e % 2 == 1) result = result * a % n;
        a = a * a % n;
    }
    return result;
}

// Does n look like a prime to the number a? Here n - 1 = 2^s * d.
bool passes(long long a, long long n, int s, long long d) {
    long long x = power(a, d, n);
    if (x == 1 || x == n - 1) return true;
    for (int i = 1; i < s; i++) {
        x = x * x % n;
        if (x == n - 1) return true;
    }
    return false;                       // impossible for a prime
}

// "false" is certain. "true" is wrong with a chance of at most 1 in 4^rounds.
// Works for n below 3 000 000 000, so that a * a fits into a long long.
bool isProbablyPrime(long long n, int rounds, mt19937& randomNumbers) {
    if (n < 4) return n == 2 || n == 3;
    if (n % 2 == 0) return false;
    int s = 0;
    long long d = n - 1;
    while (d % 2 == 0) {
        d /= 2;
        s++;
    }
    uniform_int_distribution<long long> anyNumber(2, n - 2);
    for (int i = 0; i < rounds; i++) {
        if (!passes(anyNumber(randomNumbers), n, s, d)) return false;
    }
    return true;
}

int main() {
    mt19937 randomNumbers(1);
    cout << boolalpha;
    cout << isProbablyPrime(561, 20, randomNumbers) << '\n';            // false: 561 = 3 * 11 * 17
    cout << isProbablyPrime(7919, 20, randomNumbers) << '\n';           // true
    cout << isProbablyPrime(2147483647, 20, randomNumbers) << '\n';     // true
}
