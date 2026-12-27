#include <iostream>
using namespace std;

// Returns base to the power n, for a whole number n that is not negative.
long long power(long long base, int n) {
    long long result = 1;
    long long square = base;            // base^1, then base^2, base^4, base^8 ...
    while (n > 0) {
        if (n % 2 == 1) {               // the last bit of n is 1
            result *= square;
        }
        n /= 2;                         // go on with the next bit
        if (n > 0) square *= square;
    }
    return result;
}

int main() {
    cout << power(3, 13) << '\n';   // 1594323
}
