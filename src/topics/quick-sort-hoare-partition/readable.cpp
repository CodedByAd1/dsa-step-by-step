#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Splits a[low..high]. Nothing up to the returned place is larger than anything after it.
int partition(vector<int>& a, int low, int high) {
    int pivot = a[low + (high - low) / 2];
    int i = low - 1;
    int j = high + 1;
    while (true) {
        do i++; while (a[i] < pivot);    // skip numbers that are on the correct side
        do j--; while (a[j] > pivot);
        if (i >= j) return j;            // i and j have met
        swap(a[i], a[j]);
    }
}

// Sorts a[low..high] in place.
void quickSort(vector<int>& a, int low, int high) {
    if (low < high) {
        int p = partition(a, low, high);
        quickSort(a, low, p);            // p stays in the left part here
        quickSort(a, p + 1, high);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    quickSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
