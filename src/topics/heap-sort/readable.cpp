#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Moves a[i] down until no child is larger. The heap is a[0..size-1].
void siftDown(vector<int>& a, int i, int size) {
    while (2 * i + 1 < size) {
        int child = 2 * i + 1;           // left child
        if (child + 1 < size && a[child + 1] > a[child]) {
            child++;                     // the right child is larger
        }
        if (a[child] <= a[i]) return;
        swap(a[i], a[child]);
        i = child;
    }
}

// Sorts a in place.
void heapSort(vector<int>& a) {
    int n = (int)a.size();
    for (int i = n / 2 - 1; i >= 0; i--) {   // build the heap, last parent first
        siftDown(a, i, n);
    }
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);                  // the largest number goes to the end
        siftDown(a, 0, end);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    heapSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
