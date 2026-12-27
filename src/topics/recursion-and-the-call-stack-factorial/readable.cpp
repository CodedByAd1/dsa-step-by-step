#include <iostream>
using namespace std;

// A long long holds the answer for n up to 20.
long long factorial(int n) {
    if (n < 2) return 1;                    // base case: no new call
    long long smaller = factorial(n - 1);   // this call waits here
    return n * smaller;
}

int main() {
    cout << factorial(5) << '\n';   // 120
}
