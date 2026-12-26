#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Sorts a list of whole numbers in place. They must be 0 or more.
void radixSort(vector<int>& a) {
    if (a.empty()) return;
    int largest = *max_element(a.begin(), a.end());
    // place is 1 for ones, 10 for tens, 100 for hundreds
    for (long long place = 1; place <= largest; place *= 10) {
        vector<vector<int>> buckets(10);
        for (int value : a) {
            int digit = value / place % 10;
            buckets[digit].push_back(value);
        }
        int k = 0;
        for (auto& bucket : buckets) {
            for (int value : bucket) a[k++] = value;
        }
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    radixSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
