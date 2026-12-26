#include <algorithm>
#include <array>
#include <iostream>
#include <vector>
using namespace std;

// Sorts a list of whole numbers in place. They must be 0 or more.
void radixSort(vector<int>& a) {
    if (a.empty()) return;
    vector<int> spare(a.size());
    int largest = *max_element(a.begin(), a.end());
    for (int shift = 0; shift < 32 && largest >> shift; shift += 8) {   // 8 bits at a time, so 256 buckets
        array<int, 257> start{};
        for (int value : a) start[(value >> shift & 255) + 1]++;
        for (int d = 0; d < 256; d++) start[d + 1] += start[d];         // where bucket d begins
        for (int value : a) spare[start[value >> shift & 255]++] = value;
        a.swap(spare);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    radixSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
