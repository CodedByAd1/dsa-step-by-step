#include <iostream>
#include <vector>
using namespace std;

// Returns a position of x in the sorted list a, or -1.
int interpolationSearch(const vector<int>& a, int x) {
    int low = 0;
    int high = (int)a.size() - 1;
    while (low <= high && a[low] <= x && x <= a[high]) {
        if (a[low] == a[high]) return low;    // every number here is x
        // Guess the place from the size of x. long long, because the product can be large.
        int pos = low + (int)(((long long)x - a[low]) * (high - low) / ((long long)a[high] - a[low]));
        if (a[pos] == x) return pos;
        if (a[pos] < x) low = pos + 1;
        else high = pos - 1;
    }
    return -1;
}

int main() {
    vector<int> numbers = {8, 17, 25, 42, 68, 91};
    cout << interpolationSearch(numbers, 68) << '\n';    // 4
    cout << interpolationSearch(numbers, 50) << '\n';    // -1
}
