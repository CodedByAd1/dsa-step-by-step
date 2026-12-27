#include <iostream>
#include <vector>
using namespace std;

// Returns the first position of x in the sorted list a, or -1.
int binarySearch(const vector<int>& a, int x) {
    if (a.empty()) return -1;
    const int* base = a.data();
    int n = (int)a.size();
    // One comparison in each round, and no "found it" check inside.
    // Most compilers turn the ?: into a step without a jump,
    // so the processor never has to guess which half comes next.
    while (n > 1) {
        int half = n / 2;
        base = base[half - 1] < x ? base + half : base;
        n -= half;
    }
    return *base == x ? (int)(base - a.data()) : -1;
}

int main() {
    vector<int> numbers = {8, 17, 25, 42, 68, 91};
    cout << binarySearch(numbers, 25) << '\n';    // 2
    cout << binarySearch(numbers, 50) << '\n';    // -1
}
