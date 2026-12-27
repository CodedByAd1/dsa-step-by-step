#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Insertion sort, for at most five numbers.
void sortFew(vector<int>& a, int low, int high) {
    for (int i = low + 1; i <= high; i++)
        for (int j = i; j > low && a[j - 1] > a[j]; j--) swap(a[j - 1], a[j]);
}

// Puts the pivot in its final place and returns that place.
int partition(vector<int>& a, int low, int high) {
    int pivot = a[high];
    int i = low;
    for (int j = low; j < high; j++) {
        if (a[j] <= pivot) swap(a[i++], a[j]);
    }
    swap(a[i], a[high]);
    return i;
}

// Puts the right number at a[k], as if a[low..high] were sorted.
void selectPlace(vector<int>& a, int low, int high, int k) {
    while (high - low >= 5) {
        // The median of each group of five goes to the front.
        int front = low;
        for (int start = low; start <= high; start += 5) {
            int end = min(start + 4, high);
            sortFew(a, start, end);
            swap(a[front++], a[(start + end) / 2]);
        }

        // The median of these medians is a good pivot.
        int middle = (low + front - 1) / 2;
        selectPlace(a, low, front - 1, middle);
        swap(a[middle], a[high]);
        int p = partition(a, low, high);
        if (p == k) return;
        if (k < p) high = p - 1;
        else low = p + 1;
    }
    sortFew(a, low, high);
}

// k = 1 asks for the smallest number.
int kthSmallest(vector<int>& a, int k) {
    selectPlace(a, 0, (int)a.size() - 1, k - 1);
    return a[k - 1];
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';    // 25
}
