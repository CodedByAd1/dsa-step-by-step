#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// k = 1 asks for the smallest number.
int kthSmallest(vector<int>& a, int k) {
    k--;
    int low = 0, high = (int)a.size() - 1;
    while (low < high) {                 // a loop needs no call stack
        // The number in the middle is a good pivot for a sorted list.
        int pivot = a[low + (high - low) / 2];
        int i = low, j = high;
        while (i <= j) {                 // Hoare: far fewer swaps
            while (a[i] < pivot) i++;
            while (a[j] > pivot) j--;
            if (i <= j) swap(a[i++], a[j--]);
        }
        if (k <= j) high = j;
        else if (k >= i) low = i;
        else break;                      // between the parts, all equal the pivot
    }
    return a[k];
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';    // 25
}
