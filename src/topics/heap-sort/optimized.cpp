#include <iostream>
#include <vector>
using namespace std;

// Moves the gap down until value fits in it. The heap is a[0..size-1].
void siftDown(vector<int>& a, int gap, int size, int value) {
    for (int child = 2 * gap + 1; child < size; child = 2 * gap + 1) {
        if (child + 1 < size && a[child + 1] > a[child]) child++;
        if (a[child] <= value) break;
        a[gap] = a[child];               // one write for each level, not two
        gap = child;
    }
    a[gap] = value;
}

// Sorts a in place.
void heapSort(vector<int>& a) {
    int n = (int)a.size();
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n, a[i]);
    for (int end = n - 1; end > 0; end--) {
        int value = a[end];
        a[end] = a[0];                   // the largest number goes to the end
        siftDown(a, 0, end, value);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    heapSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
