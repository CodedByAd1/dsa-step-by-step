#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

// A binary heap in a list. The children of position i are at 2i + 1 and 2i + 2.
struct MinHeap {
    vector<int> a;

    bool isEmpty() const { return a.empty(); }

    void insert(int key) {
        a.push_back(key);
        moveUp(a.size() - 1);
    }

    int smallest() const {
        if (a.empty()) throw underflow_error("the heap is empty");
        return a[0];
    }

    int removeSmallest() {
        int answer = smallest();
        a[0] = a.back();                 // the last key takes the place of the root
        a.pop_back();
        moveDown(0);
        return answer;
    }

    // Replaces a key by a smaller one. Searching for it is the slow part, O(n).
    void lowerKey(int key, int newKey) {
        auto place = find(a.begin(), a.end(), key);
        if (place == a.end() || newKey > key) throw invalid_argument("no such key, or the new key is larger");
        *place = newKey;
        moveUp(place - a.begin());
    }

private:
    void moveUp(size_t i) {
        while (i > 0 && a[i] < a[(i - 1) / 2]) {
            size_t parent = (i - 1) / 2;
            swap(a[i], a[parent]);
            i = parent;
        }
    }

    void moveDown(size_t i) {
        while (2 * i + 1 < a.size()) {
            size_t child = 2 * i + 1;
            if (child + 1 < a.size() && a[child + 1] < a[child]) child++;   // the right child is the smaller one
            if (a[i] <= a[child]) break;
            swap(a[i], a[child]);
            i = child;
        }
    }
};

int main() {
    MinHeap heap;
    for (int key : {12, 25, 18, 40, 33}) heap.insert(key);
    heap.lowerKey(40, 8);
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 8 12 18 25 33
}
