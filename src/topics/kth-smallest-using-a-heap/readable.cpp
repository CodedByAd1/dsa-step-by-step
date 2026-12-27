#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Moves heap[i] down until no child is larger.
void siftDown(vector<int>& heap, int i) {
    int n = (int)heap.size();
    while (2 * i + 1 < n) {
        int child = 2 * i + 1;
        if (child + 1 < n && heap[child + 1] > heap[child]) child++;    // take the larger child
        if (heap[child] <= heap[i]) return;
        swap(heap[i], heap[child]);
        i = child;
    }
}

// k = 1 asks for the smallest number.
int kthSmallest(const vector<int>& a, int k) {
    vector<int> heap(a.begin(), a.begin() + k);    // the k smallest numbers so far
    for (int i = k / 2 - 1; i >= 0; i--) siftDown(heap, i);
    for (int i = k; i < (int)a.size(); i++) {
        if (a[i] < heap[0]) {                      // the top does not belong any more
            heap[0] = a[i];
            siftDown(heap, 0);
        }
    }
    return heap[0];                                // the largest of the k smallest
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';       // 25
}
