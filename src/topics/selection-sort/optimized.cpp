#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place, filling it from both ends.
void selectionSort(vector<int>& a) {
    int low = 0, high = (int)a.size() - 1;
    while (low < high) {
        int smallest = low, largest = low;
        for (int j = low + 1; j <= high; j++) {
            if (a[j] < a[smallest]) smallest = j;
            else if (a[j] >= a[largest]) largest = j;
        }
        if (smallest != low) {
            swap(a[low], a[smallest]);
            if (largest == low) largest = smallest;   // that swap has just moved the largest number
        }
        if (largest != high) swap(a[high], a[largest]);
        low++;
        high--;
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    selectionSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
