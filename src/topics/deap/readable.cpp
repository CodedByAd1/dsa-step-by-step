#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

// A min heap below position 1 and a max heap below position 2. Position 0 stays empty.
// Each place in the min heap has a partner in the max heap, and its key is never larger.
struct Deap {
    vector<int> a = {0};

    int size() const { return a.size() - 1; }
    bool isEmpty() const { return size() == 0; }
    int smallest() const { check(); return a[1]; }
    int largest() const { check(); return size() > 1 ? a[2] : a[1]; }

    void insert(int key) {
        a.push_back(key);
        settle(size());
    }

    int removeSmallest() { check(); return removeAt(1); }
    int removeLargest() { check(); return removeAt(size() > 1 ? 2 : 1); }

private:
    void check() const {
        if (isEmpty()) throw underflow_error("the deap is empty");
    }

    static bool inMaxHeap(int i) {
        while (i > 2) i = (i - 1) / 2;
        return i == 2;
    }

    // The place in the other heap that belongs to place i, or 0.
    int partner(int i) const {
        int n = a.size();
        int half = 1;                        // how many places one heap has on this level
        while (4 * half - 1 <= i) half *= 2;
        if (!inMaxHeap(i)) return i + half < n ? i + half : (i + half - 1) / 2;
        int twin = i - half, best = twin;
        // Children of the twin with no place opposite them belong to place i as well.
        for (int child : {2 * twin + 1, 2 * twin + 2}) {
            bool lonely = child < n && child + 2 * half >= n;
            if (lonely && (best == twin || a[child] > a[best])) best = child;
        }
        return best;
    }

    // Moves a[i] to the right heap, and then up to its place.
    void settle(int i) {
        bool inMax = inMaxHeap(i);
        int other = partner(i);
        if (other && (inMax ? a[i] < a[other] : a[i] > a[other])) {
            swap(a[i], a[other]);
            i = other;
            inMax = !inMax;
        }
        while (i > 2) {
            int parent = (i - 1) / 2;
            if (inMax ? a[i] <= a[parent] : a[i] >= a[parent]) break;
            swap(a[i], a[parent]);
            i = parent;
        }
    }

    int removeAt(int i) {
        int answer = a[i], key = a.back();   // the last key needs a new place
        a.pop_back();
        int n = a.size();
        if (i == n) return answer;           // it was the one to remove
        bool inMax = inMaxHeap(i);
        while (2 * i + 1 < n) {              // move the empty place down
            int child = 2 * i + 1;
            if (child + 1 < n && (inMax ? a[child + 1] > a[child] : a[child + 1] < a[child])) child++;
            a[i] = a[child];
            i = child;
        }
        a[i] = key;
        settle(i);
        return answer;
    }
};

int main() {
    Deap deap;
    for (int key : {5, 45, 10, 8, 25, 40}) deap.insert(key);
    cout << deap.removeSmallest() << ' ' << deap.removeLargest() << ' ';
    cout << deap.smallest() << ' ' << deap.largest();   // 5 45 8 40
}
