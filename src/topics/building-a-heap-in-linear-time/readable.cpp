#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Moves a[i] down until no child is larger.
void moveDown(vector<int>& a, size_t i) {
    while (2 * i + 1 < a.size()) {
        size_t child = 2 * i + 1;
        if (child + 1 < a.size() && a[child + 1] > a[child]) child++;   // the right child is the larger one
        if (a[child] <= a[i]) return;
        swap(a[i], a[child]);
        i = child;
    }
}

// Turns a list into a max heap, in place.
void buildHeap(vector<int>& a) {
    int lastParent = int(a.size()) / 2 - 1;
    for (int i = lastParent; i >= 0; i--) moveDown(a, i);
}

int main() {
    vector<int> numbers = {8, 12, 17, 25, 34, 38, 42};
    buildHeap(numbers);
    for (int x : numbers) cout << x << ' ';   // 42 34 38 25 12 8 17
}
