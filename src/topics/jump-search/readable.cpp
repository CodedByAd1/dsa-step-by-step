#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

// Returns a position of x in the sorted list a, or -1.
int jumpSearch(const vector<int>& a, int x) {
    int n = (int)a.size();
    if (n == 0) return -1;
    int step = (int)sqrt((double)n);
    int start = 0;
    // Jump over every block whose last number is too small.
    while (a[min(start + step, n) - 1] < x) {
        start += step;
        if (start >= n) return -1;
    }
    // Now go through one block.
    for (int i = start; i < min(start + step, n) && a[i] <= x; i++) {
        if (a[i] == x) return i;
    }
    return -1;
}

int main() {
    vector<int> numbers = {8, 17, 25, 42, 68, 91};
    cout << jumpSearch(numbers, 68) << '\n';    // 4
    cout << jumpSearch(numbers, 50) << '\n';    // -1
}
