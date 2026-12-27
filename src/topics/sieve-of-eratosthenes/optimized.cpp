#include <iostream>
#include <vector>
using namespace std;

// Leaves out the even numbers. Place i stands for the odd number 2 * i + 1.
vector<int> sieve(int n) {
    if (n < 2) return {};
    int half = (n + 1) / 2;
    vector<char> isPrime(half, 1);
    for (int i = 1; (2 * i + 1) * (2 * i + 1) <= n; i++) {
        if (!isPrime[i]) continue;
        int p = 2 * i + 1;
        for (int k = p * p / 2; k < half; k += p) isPrime[k] = 0;
    }
    vector<int> primes = {2};
    for (int i = 1; i < half; i++) {
        if (isPrime[i]) primes.push_back(2 * i + 1);
    }
    return primes;
}

int main() {
    for (int p : sieve(30)) cout << p << ' ';   // 2 3 5 7 11 13 17 19 23 29
}
