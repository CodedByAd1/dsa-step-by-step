#include <iostream>
#include <random>
#include <utility>
#include <vector>
using namespace std;

const int SMALL = 16;                    // insertion sort is faster below this size

void insertionSort(vector<int>& a, int low, int high) {
    for (int i = low + 1; i <= high; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= low && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

void quickSort(vector<int>& a, int low, int high) {
    static mt19937 random(random_device{}());
    while (high - low >= SMALL) {
        // With a random pivot, sorted lists are no longer slow.
        int pivot = a[uniform_int_distribution<int>(low, high)(random)];
        int lt = low, i = low, gt = high;
        while (i <= gt) {
            if (a[i] < pivot) swap(a[lt++], a[i++]);
            else if (a[i] > pivot) swap(a[i], a[gt--]);
            else i++;
        }
        // Recurse into the shorter side only, then loop on the longer one.
        if (lt - low < high - gt) {
            quickSort(a, low, lt - 1);
            low = gt + 1;
        } else {
            quickSort(a, gt + 1, high);
            high = lt - 1;
        }
    }
    insertionSort(a, low, high);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    quickSort(numbers, 0, (int)numbers.size() - 1);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
