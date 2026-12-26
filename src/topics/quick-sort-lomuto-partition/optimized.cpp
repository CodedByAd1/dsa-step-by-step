#include <iostream>
#include <utility>
#include <vector>
using namespace std;

const int SMALL = 16;                    // insertion sort is faster below this size

void insertionSort(vector<int>& a, int low, int high) {
    for (int i = low + 1; i <= high; i++) {
        int value = a[i];
        int j = i - 1;
        while (j >= low && a[j] > value) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = value;
    }
}

int partition(vector<int>& a, int low, int high) {
    // Use the median of three numbers as the pivot,
    // so a list that is already sorted is no longer the worst case.
    int mid = low + (high - low) / 2;
    if (a[mid] < a[low]) swap(a[mid], a[low]);
    if (a[high] < a[low]) swap(a[high], a[low]);
    if (a[mid] < a[high]) swap(a[mid], a[high]);

    int pivot = a[high];
    int i = low;
    for (int j = low; j < high; j++) {
        if (a[j] <= pivot) swap(a[i++], a[j]);
    }
    swap(a[i], a[high]);
    return i;
}

void quickSort(vector<int>& a, int low, int high) {
    while (high - low >= SMALL) {
        int p = partition(a, low, high);
        // Recurse into the shorter side only, then loop on the longer one.
        // The call stack never grows past about log2(n) levels.
        if (p - low < high - p) {
            quickSort(a, low, p - 1);
            low = p + 1;
        } else {
            quickSort(a, p + 1, high);
            high = p - 1;
        }
    }
    insertionSort(a, low, high);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    quickSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
