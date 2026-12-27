#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// Returns how many records are moved when the files are merged in the best order.
int optimalMerge(const vector<int>& sizes) {
    priority_queue<int, vector<int>, greater<int>> heap(sizes.begin(), sizes.end());
    int moved = 0;
    while (heap.size() > 1) {
        int a = heap.top(); heap.pop();   // the two smallest files
        int b = heap.top(); heap.pop();
        moved += a + b;
        heap.push(a + b);                 // the merged file waits like the others
    }
    return moved;
}

int main() {
    cout << optimalMerge({20, 30, 10, 5, 30}) << '\n';   // 205
}
