#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a[low..high] in place.
void quickSort(vector<int>& a, int low, int high) {
    if (low >= high) return;
    int pivot = a[low];
    int lt = low, gt = high;             // the pivots end up in a[lt..gt]
    int i = low + 1;
    while (i <= gt) {
        if (a[i] < pivot) {              // goes to the left group
            swap(a[lt], a[i]);
            lt++;
            i++;
        } else if (a[i] > pivot) {       // goes to the right group
            swap(a[i], a[gt]);
            gt--;                        // a[i] is new, so check it next
        } else {                         // equal, so it stays in the middle
            i++;
        }
    }
    quickSort(a, low, lt - 1);
    quickSort(a, gt + 1, high);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    quickSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
