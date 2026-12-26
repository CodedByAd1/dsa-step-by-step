#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Returns a sorted copy of a list of whole numbers.
vector<int> countingSort(const vector<int>& a) {
    if (a.empty()) return {};
    int low = *min_element(a.begin(), a.end());
    int high = *max_element(a.begin(), a.end());
    vector<int> count(high - low + 1, 0);
    for (int value : a) count[value - low]++;
    for (size_t i = 1; i < count.size(); i++) {
        count[i] += count[i - 1];        // how many numbers are at most low + i
    }
    vector<int> out(a.size());
    for (int i = (int)a.size() - 1; i >= 0; i--) {   // last to first keeps equal numbers in order
        count[a[i] - low]--;
        out[count[a[i] - low]] = a[i];
    }
    return out;
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    numbers = countingSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
