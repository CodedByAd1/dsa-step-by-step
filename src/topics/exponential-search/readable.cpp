#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Returns a position of x in the sorted list a, or -1.
int exponentialSearch(const vector<int>& a, int x) {
    int n = (int)a.size();
    if (n == 0) return -1;
    if (a[0] == x) return 0;
    // Double the bound until it is past x.
    int bound = 1;
    while (bound < n && a[bound] <= x) bound *= 2;
    // Binary search between the last two bounds.
    int low = bound / 2;
    int high = min(bound, n - 1);
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> numbers = {8, 17, 25, 42, 68, 91};
    cout << exponentialSearch(numbers, 68) << '\n';    // 4
    cout << exponentialSearch(numbers, 50) << '\n';    // -1
}
