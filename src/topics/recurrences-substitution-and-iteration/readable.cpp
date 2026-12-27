#include <cmath>
#include <iostream>
#include <string>
using namespace std;

// The time of four methods, from the time of a smaller input. T(1) = 1.
long long binarySearch(long long n) { return n == 1 ? 1 : binarySearch(n / 2) + 1; }
long long mergeSort(long long n) { return n == 1 ? 1 : 2 * mergeSort(n / 2) + n; }
long long badQuickSort(long long n) { return n == 1 ? 1 : badQuickSort(n - 1) + n; }
long long hanoi(long long n) { return n == 1 ? 1 : 2 * hanoi(n - 1) + 1; }

void compare(const string& name, long long steps, double formula) {
    cout << name << ' ' << steps << ' ' << llround(formula) << '\n';
}

int main() {
    int n = 16;
    compare("binary search", binarySearch(n), log2(n) + 1);             // 5 5
    compare("merge sort", mergeSort(n), n * log2(n) + n);               // 80 80
    compare("quick sort, bad luck", badQuickSort(n), n * (n + 1) / 2);  // 136 136
    compare("Tower of Hanoi", hanoi(n), pow(2, n) - 1);                 // 65535 65535
}
