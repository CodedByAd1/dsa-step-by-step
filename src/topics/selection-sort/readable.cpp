#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Sorts a in place.
void selectionSort(vector<int>& a) {
    int n = (int)a.size();
    for (int i = 0; i < n - 1; i++) {
        int smallest = i;                // position of the smallest number so far
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[smallest]) smallest = j;
        }
        swap(a[i], a[smallest]);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    selectionSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
