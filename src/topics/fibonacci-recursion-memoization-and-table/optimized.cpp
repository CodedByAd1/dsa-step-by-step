#include <iostream>
#include <utility>
using namespace std;

// Each number needs only the two before it, so two variables replace the table.
// Unsigned numbers of 64 bits are large enough up to n = 93.
unsigned long long fib(int n) {
    unsigned long long current = 0, following = 1;
    for (int i = 0; i < n; i++) {
        current = exchange(following, current + following);
    }
    return current;
}

int main() {
    cout << fib(20) << '\n';   // 6765
}
