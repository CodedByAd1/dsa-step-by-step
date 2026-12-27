#include <iostream>
#include <vector>
using namespace std;

// Returns all prime numbers up to n.
vector<int> sieve(int n) {
    vector<bool> isPrime(n + 1, true);
    for (int p = 2; p * p <= n; p++) {
        if (!isPrime[p]) continue;
        for (int multiple = p * p; multiple <= n; multiple += p) {
            isPrime[multiple] = false;
        }
    }
    vector<int> primes;
    for (int v = 2; v <= n; v++) {
        if (isPrime[v]) primes.push_back(v);
    }
    return primes;
}

int main() {
    for (int p : sieve(30)) cout << p << ' ';   // 2 3 5 7 11 13 17 19 23 29
}
