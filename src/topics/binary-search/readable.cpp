#include <iostream>
#include <vector>
using namespace std;

// Returns a position of x in the sorted list a, or -1.
int binarySearch(const vector<int>& a, int x) {
    int low = 0;
    int high = (int)a.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;    // low + high could be too large for an int
        if (a[mid] == x) return mid;
        if (a[mid] < x) low = mid + 1;       // x can only be to the right
        else high = mid - 1;                 // x can only be to the left
    }
    return -1;
}

int main() {
    vector<int> numbers = {8, 17, 25, 42, 68, 91};
    cout << binarySearch(numbers, 25) << '\n';    // 2
    cout << binarySearch(numbers, 50) << '\n';    // -1
}
