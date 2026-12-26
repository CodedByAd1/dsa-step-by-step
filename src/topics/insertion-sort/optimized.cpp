#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Sorts a in place.
void insertionSort(vector<int>& a) {
    for (size_t i = 1; i < a.size(); i++) {
        int key = a[i];
        auto end = a.begin() + i;
        // Binary search finds the place in the sorted part a[0..i-1].
        // upper_bound goes after equal numbers, so they keep their order.
        auto place = upper_bound(a.begin(), end, key);
        move_backward(place, end, end + 1);        // move the larger numbers in one block
        *place = key;
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    insertionSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
