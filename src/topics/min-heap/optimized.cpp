#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

// Moves a gap through the heap and writes the key once at the end, so each level costs one write and not a swap.
// insert returns a handle. A table says where each handle is now, so lowerKey does not have to search.
struct MinHeap {
    struct Item { int key; int handle; };
    vector<Item> a;
    vector<size_t> place;                // place[handle] = position in a

    bool isEmpty() const { return a.empty(); }

    int insert(int key) {
        int handle = place.size();
        place.push_back(a.size());
        a.push_back({key, handle});
        moveUp(a.size() - 1);
        return handle;
    }

    int smallest() const {
        if (a.empty()) throw underflow_error("the heap is empty");
        return a[0].key;
    }

    int removeSmallest() {
        int answer = smallest();
        Item last = a.back();
        a.pop_back();
        if (!a.empty()) moveDown(last);
        return answer;
    }

    void lowerKey(int handle, int newKey) {
        size_t i = place[handle];
        if (newKey > a[i].key) throw invalid_argument("the new key is larger");
        a[i].key = newKey;
        moveUp(i);
    }

private:
    void put(size_t i, Item item) {
        a[i] = item;
        place[item.handle] = i;
    }

    void moveUp(size_t gap) {
        Item item = a[gap];
        while (gap > 0 && item.key < a[(gap - 1) / 2].key) {
            put(gap, a[(gap - 1) / 2]);
            gap = (gap - 1) / 2;
        }
        put(gap, item);
    }

    // Starts with a gap at the root and looks for the place of this item.
    void moveDown(Item item) {
        size_t gap = 0, n = a.size();
        while (2 * gap + 1 < n) {
            size_t child = 2 * gap + 1;
            if (child + 1 < n && a[child + 1].key < a[child].key) child++;
            if (item.key <= a[child].key) break;
            put(gap, a[child]);
            gap = child;
        }
        put(gap, item);
    }
};

int main() {
    MinHeap heap;
    int handle = 0;
    for (int key : {12, 25, 18, 33, 40}) handle = heap.insert(key);
    heap.lowerKey(handle, 8);            // the last key was 40
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 8 12 18 25 33
}
