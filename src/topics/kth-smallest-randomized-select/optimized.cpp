#include <iostream>
#include <random>
#include <utility>
#include <vector>
using namespace std;

mt19937 dice(random_device{}());

// k = 1 asks for the smallest number.
int kthSmallest(vector<int>& a, int k) {
    k--;
    int low = 0, high = (int)a.size() - 1;
    while (low < high) {
        int pivot = a[uniform_int_distribution<int>(low, high)(dice)];
        // Split into three parts: smaller, equal and larger. Equal numbers are
        // never looked at again, so many of them make it faster, not slower.
        int small = low, i = low, large = high;
        while (i <= large) {
            if (a[i] < pivot) swap(a[small++], a[i++]);
            else if (a[i] > pivot) swap(a[i], a[large--]);
            else i++;
        }
        if (k < small) high = small - 1;
        else if (k > large) low = large + 1;
        else return pivot;
    }
    return a[k];
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << kthSmallest(numbers, 3) << '\n';    // 25
}
