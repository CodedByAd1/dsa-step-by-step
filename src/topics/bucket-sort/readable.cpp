#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

// Sorts a list of whole numbers in place.
void bucketSort(vector<int>& a) {
    if (a.empty()) return;
    int low = *min_element(a.begin(), a.end());
    int high = *max_element(a.begin(), a.end());
    int k = ((int)a.size() + 1) / 2;     // one bucket for every two numbers
    int width = (high - low) / k + 1;    // how many values each bucket covers
    vector<vector<int>> buckets(k);
    for (int value : a) buckets[(value - low) / width].push_back(value);
    int place = 0;
    for (auto& bucket : buckets) {
        insertionSort(bucket);
        for (int value : bucket) a[place++] = value;
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    bucketSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
