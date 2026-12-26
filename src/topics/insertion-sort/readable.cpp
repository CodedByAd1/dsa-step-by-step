#include <iostream>
#include <vector>
using namespace std;

// Sorts a in place.
void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i];                  // take the next number out
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];             // move a larger number one place right
            j--;
        }
        a[j + 1] = key;                  // drop it in the gap
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    insertionSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
