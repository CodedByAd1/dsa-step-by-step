#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Returns the largest sum of neighbours between low and high.
int maxSubarray(const vector<int>& a, int low, int high) {
    if (low == high) return a[low];
    int mid = (low + high) / 2;

    // The best run that crosses the cut: go both ways from there.
    int left = a[mid], right = a[mid + 1];
    for (int i = mid, sum = 0; i >= low; i--) {
        sum += a[i];
        left = max(left, sum);
    }
    for (int i = mid + 1, sum = 0; i <= high; i++) {
        sum += a[i];
        right = max(right, sum);
    }
    return max({maxSubarray(a, low, mid), maxSubarray(a, mid + 1, high), left + right});
}

int main() {
    vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << maxSubarray(a, 0, (int)a.size() - 1) << '\n';   // 6
}
