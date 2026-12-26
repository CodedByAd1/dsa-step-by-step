#include <iostream>
#include <vector>
using namespace std;

// Sorts a in place.
void shellSort(vector<int>& a) {
    int n = (int)a.size();
    // Gaps found by experiment (Marcin Ciura, 2001).
    for (int gap : {701, 301, 132, 57, 23, 10, 4, 1}) {
        for (int i = gap; i < n; i++) {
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
