#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place.
void cocktailSort(vector<int>& a) {
    int low = 0, high = (int)a.size() - 1;
    while (low < high) {
        int lastSwap = low;
        for (int j = low; j < high; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                lastSwap = j;
            }
        }
        high = lastSwap;                 // everything after it is sorted
        lastSwap = high;
        for (int j = high; j > low; j--) {
            if (a[j - 1] > a[j]) {
                swap(a[j - 1], a[j]);
                lastSwap = j;
            }
        }
        low = lastSwap;                  // everything before it is sorted
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cocktailSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
