#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

// A min heap whose nodes have d children. Those of position i start at d * i + 1.
struct DAryHeap {
    size_t d;
    vector<int> a;

    explicit DAryHeap(size_t children = 4) : d(children) {}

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
        while (i > 0 && a[i] < a[(i - 1) / d]) {
            size_t parent = (i - 1) / d;
            swap(a[i], a[parent]);
            i = parent;
        }
    }

    void moveDown(size_t i) {
        while (d * i + 1 < a.size()) {
            size_t first = d * i + 1, end = min(first + d, a.size());
            size_t child = min_element(a.begin() + first, a.begin() + end) - a.begin();
            if (a[i] <= a[child]) break;
            swap(a[i], a[child]);
            i = child;
        }
    }
};

int main() {
    DAryHeap heap(4);
    for (int key : {15, 22, 11, 30, 41, 26, 7}) heap.insert(key);
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 7 11 15 22 26 30 41
}
