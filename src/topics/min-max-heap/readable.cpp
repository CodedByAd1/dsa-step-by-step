#include <initializer_list>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

// Levels 0, 2, 4 are min levels, and levels 1, 3, 5 are max levels.
bool onMaxLevel(size_t i) {
    bool onMax = false;
    for (; i > 0; i = (i - 1) / 2) onMax = !onMax;
    return onMax;
}

// A heap that gives out the smallest and the largest key.
struct MinMaxHeap {
    vector<int> a;

    bool isEmpty() const { return a.empty(); }
    int smallest() const { check(); return a[0]; }
    int largest() const { return a[largestPlace()]; }

    void insert(int key) {
        a.push_back(key);
        size_t i = a.size() - 1;
        if (i > 0) {
            size_t parent = (i - 1) / 2;
            if (better(parent, i, onMaxLevel(i))) {
                swap(a[i], a[parent]);       // it was on the wrong kind of level
                i = parent;
            }
        }
        moveUp(i);
    }

    int removeSmallest() { check(); return removeAt(0); }
    int removeLargest() { return removeAt(largestPlace()); }

private:
    void check() const {
        if (a.empty()) throw underflow_error("the heap is empty");
    }

    // The largest key is one of the children of the root.
    size_t largestPlace() const {
        check();
        if (a.size() < 3) return a.size() - 1;
        return a[1] > a[2] ? 1 : 2;
    }

    // True if a[i] belongs above a[j] on levels of this kind.
    bool better(size_t i, size_t j, bool onMax) const { return onMax ? a[i] > a[j] : a[i] < a[j]; }

    // Goes up two levels at a time, so the kind of level stays the same.
    void moveUp(size_t i) {
        bool onMax = onMaxLevel(i);
        while (i > 2) {
            size_t grandparent = ((i - 1) / 2 - 1) / 2;
            if (!better(i, grandparent, onMax)) break;
            swap(a[i], a[grandparent]);
            i = grandparent;
        }
    }

    int removeAt(size_t i) {
        int answer = a[i];
        a[i] = a.back();
        a.pop_back();
        if (i < a.size()) moveDown(i);
        return answer;
    }

    void moveDown(size_t i) {
        bool onMax = onMaxLevel(i);
        while (2 * i + 1 < a.size()) {
            size_t best = 2 * i + 1;         // the best of the children and grandchildren
            for (size_t j : {2 * i + 2, 4 * i + 3, 4 * i + 4, 4 * i + 5, 4 * i + 6}) {
                if (j < a.size() && !better(best, j, onMax)) best = j;
            }
            if (!better(best, i, onMax)) break;
            swap(a[i], a[best]);
            if (best <= 2 * i + 2) break;    // a child, so there is nothing below it
            size_t parent = (best - 1) / 2;
            if (better(parent, best, onMax)) swap(a[best], a[parent]);
            i = best;
        }
    }
};

int main() {
    MinMaxHeap heap;
    for (int key : {8, 71, 65, 24, 31, 19}) heap.insert(key);
    cout << heap.removeSmallest() << ' ' << heap.removeLargest() << ' ';
    cout << heap.smallest() << ' ' << heap.largest();   // 8 71 19 65
}
