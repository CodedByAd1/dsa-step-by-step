#include <cmath>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

const int SMALL = 16;                    // insertion sort is faster up to this size

void insertionSort(vector<int>& a, int low, int high) {
    for (int i = low + 1; i <= high; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= low && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

// Moves position i of the heap down. The heap begins at a[low].
void siftDown(vector<int>& a, int low, int i, int size) {
    while (2 * i + 1 < size) {
        int child = 2 * i + 1;
        if (child + 1 < size && a[low + child + 1] > a[low + child]) child++;
        if (a[low + child] <= a[low + i]) return;
        swap(a[low + i], a[low + child]);
        i = child;
    }
}

void heapSort(vector<int>& a, int low, int high) {
    int n = high - low + 1;
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, low, i, n);
    for (int end = n - 1; end > 0; end--) {
        swap(a[low], a[low + end]);
        siftDown(a, low, 0, end);
    }
}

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

// Sorts a[low..high], splitting it at most limit times in a row.
void sortPart(vector<int>& a, int low, int high, int limit) {
    if (high - low < SMALL) {
        insertionSort(a, low, high);
    } else if (limit == 0) {             // the splits have been poor
        heapSort(a, low, high);
    } else {
        int p = partition(a, low, high);
        sortPart(a, low, p - 1, limit - 1);
        sortPart(a, p + 1, high, limit - 1);
    }
}

// Sorts a in place.
void introSort(vector<int>& a) {
    if (a.empty()) return;
    int limit = 2 * (int)log2(a.size());
    sortPart(a, 0, (int)a.size() - 1, limit);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    introSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
