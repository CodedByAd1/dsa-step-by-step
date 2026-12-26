#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place.
void bubbleSort(vector<int>& a) {
    int end = (int)a.size() - 1;
    while (end > 0) {
        int lastSwap = 0;
        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                lastSwap = j;
            }
        }
        end = lastSwap;                  // everything after it is sorted
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    bubbleSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
