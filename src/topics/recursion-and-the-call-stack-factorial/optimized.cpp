#include <iostream>
using namespace std;

// A loop instead of calls, so nothing piles up on the call stack.
long long factorial(int n) {
    long long result = 1;
    for (int k = 2; k <= n; k++) result *= k;
    return result;
}

int main() {
    cout << factorial(5) << '\n';   // 120
}
