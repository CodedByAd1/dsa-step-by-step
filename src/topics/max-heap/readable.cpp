#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

// A binary heap in a list, with the largest key at position 0.
struct MaxHeap {
    vector<int> a;

    bool isEmpty() const { return a.empty(); }

    void insert(int key) {
        a.push_back(key);
        moveUp(a.size() - 1);
    }

    int largest() const {
        if (a.empty()) throw underflow_error("the heap is empty");
        return a[0];
    }

    int removeLargest() {
        int answer = largest();
        a[0] = a.back();                 // the last key takes the place of the root
        a.pop_back();
        moveDown(0);
        return answer;
    }

    // Replaces a key by a larger one. Searching for it is the slow part, O(n).
    void raiseKey(int key, int newKey) {
        auto place = find(a.begin(), a.end(), key);
        if (place == a.end() || newKey < key) throw invalid_argument("no such key, or the new key is smaller");
        *place = newKey;
        moveUp(place - a.begin());
    }

private:
    void moveUp(size_t i) {
        while (i > 0 && a[i] > a[(i - 1) / 2]) {
            size_t parent = (i - 1) / 2;
            swap(a[i], a[parent]);
            i = parent;
        }
    }

    void moveDown(size_t i) {
        while (2 * i + 1 < a.size()) {
            size_t child = 2 * i + 1;
            if (child + 1 < a.size() && a[child + 1] > a[child]) child++;   // the right child is the larger one
            if (a[i] >= a[child]) break;
            swap(a[i], a[child]);
            i = child;
        }
    }
};

int main() {
    MaxHeap heap;
    for (int key : {40, 71, 65, 12, 52}) heap.insert(key);
    heap.raiseKey(12, 95);
    while (!heap.isEmpty()) cout << heap.removeLargest() << ' ';   // 95 71 65 52 40
}
