#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place.
void bubbleSort(vector<int>& a) {
    for (int end = (int)a.size() - 1; end > 0; end--) {
        bool swapped = false;
        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) return;            // every pair was in order
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    bubbleSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
