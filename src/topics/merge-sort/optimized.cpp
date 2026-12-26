#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Joins a[low..mid-1] and a[mid..high-1].
void merge(vector<int>& a, vector<int>& spare, int low, int mid, int high) {
    // Only the left half needs a copy: the right half is never
    // overwritten before it has been read.
    copy(a.begin() + low, a.begin() + mid, spare.begin() + low);
    int i = low, j = mid, k = low;
    while (i < mid && j < high) {
        if (spare[i] <= a[j]) a[k++] = spare[i++];
        else a[k++] = a[j++];
    }
    while (i < mid) a[k++] = spare[i++];
}

// Sorts a without recursion, using one spare array for every merge.
void mergeSort(vector<int>& a) {
    int n = (int)a.size();
    vector<int> spare(n);
    for (int size = 1; size < n; size *= 2) {      // parts of 1, 2, 4, 8, ...
        for (int low = 0; low + size < n; low += 2 * size) {
            int mid = low + size;
            int high = min(low + 2 * size, n);
            if (a[mid - 1] > a[mid]) {             // skip parts already in order
                merge(a, spare, low, mid, high);
            }
        }
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    mergeSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
