#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Puts the pivot in its final place and returns that place.
int partition(vector<int>& a, int low, int high) {
    int pivot = a[high];
    int i = low;                         // next free place on the small side
    for (int j = low; j < high; j++) {
        if (a[j] <= pivot) {
            swap(a[i], a[j]);
            i++;
        }
    }
    swap(a[i], a[high]);
    return i;
}

// Sorts a[low..high] in place.
void quickSort(vector<int>& a, int low, int high) {
    if (low < high) {
        int p = partition(a, low, high);
        quickSort(a, low, p - 1);        // sort the small side
        quickSort(a, p + 1, high);       // sort the large side
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    quickSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
