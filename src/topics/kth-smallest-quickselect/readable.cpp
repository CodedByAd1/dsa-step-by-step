#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Puts the pivot in its final place and returns that place.
int partition(vector<int>& a, int low, int high) {
    int pivot = a[high];
    int i = low;
    for (int j = low; j < high; j++) {
        if (a[j] <= pivot) swap(a[i++], a[j]);
    }
    swap(a[i], a[high]);
    return i;
}

// Returns the number that belongs at a[k] when a is sorted.
int quickselect(vector<int>& a, int low, int high, int k) {
    if (low == high) return a[low];
    int p = partition(a, low, high);
    if (p == k) return a[p];
    if (k < p) return quickselect(a, low, p - 1, k);    // only the small side
    return quickselect(a, p + 1, high, k);              // only the large side
}

// k = 1 asks for the smallest number.
int kthSmallest(vector<int>& a, int k) {
    return quickselect(a, 0, (int)a.size() - 1, k - 1);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';            // 25
}
