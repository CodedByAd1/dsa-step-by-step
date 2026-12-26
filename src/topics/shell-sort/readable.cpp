#include <iostream>
#include <vector>
using namespace std;

// Sorts a in place.
void shellSort(vector<int>& a) {
    int n = (int)a.size();
    for (int gap = n / 2; gap > 0; gap /= 2) {
        for (int i = gap; i < n; i++) {          // insertion sort, one gap at a time
            int key = a[i];
            int j = i;
            while (j >= gap && a[j - gap] > key) {
                a[j] = a[j - gap];
                j -= gap;
            }
            a[j] = key;
        }
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    shellSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
