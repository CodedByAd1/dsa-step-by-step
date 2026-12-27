#include <iostream>
using namespace std;

// Only the last two numbers are needed, so a loop does it without any calls.
long long fib(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return a;
}

int main() {
    for (int n = 0; n < 10; n++) cout << fib(n) << ' ';   // 0 1 1 2 3 5 8 13 21 34
}
