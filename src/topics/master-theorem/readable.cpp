#include <cmath>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

// Writes n^p in a short form.
string power(double p) {
    if (p == 0) return "1";
    if (p == 1) return "n";
    ostringstream text;
    text.precision(3);
    text << "n^" << p;
    return text.str();
}

// The growth of T(n) = a*T(n/b) + n^k, for whole numbers a >= 1, b >= 2 and k >= 0.
string master(long long a, long long b, int k) {
    long long less = 1;
    for (int i = 0; i < k; i++) less *= b;          // b^k
    if (a > less) return power(log(a) / log(b));    // the calls at the bottom decide
    if (a < less) return power(k);                  // the first call decides
    return k == 0 ? "log n" : power(k) + " log n";  // all levels are equal
}

int main() {
    cout << master(1, 2, 0) << '\n';    // log n: binary search
    cout << master(2, 2, 1) << '\n';    // n log n: merge sort
    cout << master(7, 2, 2) << '\n';    // n^2.81: Strassen
    cout << master(2, 2, 2) << '\n';    // n^2
}
