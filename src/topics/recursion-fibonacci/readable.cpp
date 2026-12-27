#include <iostream>
using namespace std;

long long fib(int n) {
    if (n < 2) return n;        // base cases: fib(0) = 0 and fib(1) = 1
    long long a = fib(n - 1);   // finished completely before the next line starts
    long long b = fib(n - 2);
    return a + b;
}

int main() {
    for (int n = 0; n < 10; n++) cout << fib(n) << ' ';   // 0 1 1 2 3 5 8 13 21 34
}
