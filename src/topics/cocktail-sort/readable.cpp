#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place.
void cocktailSort(vector<int>& a) {
    int low = 0, high = (int)a.size() - 1;
    while (low < high) {
        bool swapped = false;
        for (int j = low; j < high; j++) {       // carry the largest number right
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        high--;
        for (int j = high; j > low; j--) {       // carry the smallest number left
            if (a[j - 1] > a[j]) {
                swap(a[j - 1], a[j]);
                swapped = true;
            }
        }
        low++;
        if (!swapped) return;                    // every pair was in order
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cocktailSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
