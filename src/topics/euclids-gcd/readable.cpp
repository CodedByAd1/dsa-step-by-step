#include <iostream>
using namespace std;

// Returns the greatest number that divides both a and b.
int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b;
        a = b;
        b = rest;
    }
    return a;
}

int main() {
    cout << gcd(48, 18) << ' ' << gcd(35, 12) << '\n';   // 6 1
}
