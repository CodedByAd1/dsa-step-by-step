#include <iostream>
#include <queue>
#include <vector>
using namespace std;

// k = 1 asks for the smallest number.
int kthSmallest(const vector<int>& a, int k) {
    // A priority_queue keeps the largest number on top.
    priority_queue<int> heap(a.begin(), a.begin() + k);
    for (size_t i = k; i < a.size(); i++) {
        if (a[i] < heap.top()) {
            heap.pop();
            heap.push(a[i]);
        }
    }
    return heap.top();
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';    // 25
}
