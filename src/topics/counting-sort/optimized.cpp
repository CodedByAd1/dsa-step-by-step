#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Sorts a list of whole numbers in place.
void countingSort(vector<int>& a) {
    if (a.empty()) return;
    int low = *min_element(a.begin(), a.end());
    int high = *max_element(a.begin(), a.end());
    vector<int> count(high - low + 1, 0);
    for (int value : a) count[value - low]++;
    auto place = a.begin();
    for (size_t i = 0; i < count.size(); i++) {      // write each value as often as it was counted
        place = fill_n(place, count[i], low + (int)i);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    countingSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
