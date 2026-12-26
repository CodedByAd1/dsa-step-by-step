#include <iostream>
#include <vector>
using namespace std;

// Joins two sorted halves into one sorted part.
void merge(vector<int>& a, int low, int mid, int high) {
    vector<int> left(a.begin() + low, a.begin() + mid + 1);
    vector<int> right(a.begin() + mid + 1, a.begin() + high + 1);
    size_t i = 0, j = 0;
    int k = low;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) {       // <= keeps equal numbers in order
            a[k++] = left[i++];
        } else {
            a[k++] = right[j++];
        }
    }
    while (i < left.size()) a[k++] = left[i++];    // copy what is left over
    while (j < right.size()) a[k++] = right[j++];
}

// Sorts a[low..high].
void mergeSort(vector<int>& a, int low, int high) {
    if (low < high) {
        int mid = low + (high - low) / 2;
        mergeSort(a, low, mid);
        mergeSort(a, mid + 1, high);
        merge(a, low, mid, high);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    mergeSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
