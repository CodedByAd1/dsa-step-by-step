#include <algorithm>
#include <cmath>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

const int SMALL = 16;                    // short parts are left for the last step

int partition(vector<int>& a, int low, int high) {
    // The median of three numbers is rarely a poor pivot.
    int x = a[low], y = a[low + (high - low) / 2], z = a[high];
    int pivot = max(min(x, y), min(max(x, y), z));
    int i = low - 1;
    int j = high + 1;
    while (true) {
        do i++; while (a[i] < pivot);
        do j--; while (a[j] > pivot);
        if (i >= j) return j;
        swap(a[i], a[j]);
    }
}

void split(vector<int>& a, int low, int high, int limit) {
    while (high - low >= SMALL) {
        if (limit-- == 0) {              // the splits have been poor, so use a heap
            make_heap(a.begin() + low, a.begin() + high + 1);
            sort_heap(a.begin() + low, a.begin() + high + 1);
            return;
        }
        int p = partition(a, low, high);
        split(a, p + 1, high, limit);
        high = p;                        // loop on the left side, with no second call
    }
}

// Sorts a in place.
void introSort(vector<int>& a) {
    if (a.empty()) return;
    int n = (int)a.size();
    split(a, 0, n - 1, 2 * (int)log2(n));
    // No number is far from its final place now, so insertion sort is quick.
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    introSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
