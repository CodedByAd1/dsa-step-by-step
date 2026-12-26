#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int MIN_RUN = 32;                  // shorter runs are grown with insertion sort

struct Run {
    int start, end;                      // the run is a[start..end-1]
    int size() const { return end - start; }
};

// Returns the end of the run that begins at start. Turns it round if it falls.
int findRun(vector<int>& a, int start) {
    int n = (int)a.size();
    int end = start + 1;
    if (end == n) return end;
    bool falls = a[end] < a[start];
    while (end < n && (a[end] < a[end - 1]) == falls) end++;
    if (falls) reverse(a.begin() + start, a.begin() + end);
    return end;
}

// Sorts a[low..high-1], where a[low..start-1] is already sorted.
void insertionSort(vector<int>& a, int low, int start, int high) {
    for (int i = start; i < high; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= low && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

// Merges run i with the run after it.
void mergeRuns(vector<int>& a, vector<Run>& runs, int i) {
    int low = runs[i].start, mid = runs[i].end, high = runs[i + 1].end;
    runs[i].end = high;
    runs.erase(runs.begin() + i + 1);
    vector<int> first(a.begin() + low, a.begin() + mid);   // copy the first run out to make room
    size_t x = 0;
    int y = mid, k = low;
    while (x < first.size() && y < high) {
        if (first[x] <= a[y]) a[k++] = first[x++];         // <= keeps equal numbers in order
        else a[k++] = a[y++];
    }
    while (x < first.size()) a[k++] = first[x++];
}

// Returns which run to merge with the one after it, or -1 if none is needed.
int nextMerge(const vector<Run>& runs) {
    int n = (int)runs.size();
    // Counts from the end: size(1) is the last run.
    auto size = [&](int back) { return runs[n - back].size(); };
    // Each run must be longer than the next two together.
    if ((n > 2 && size(3) <= size(2) + size(1)) || (n > 3 && size(4) <= size(3) + size(2))) {
        return size(3) < size(1) ? n - 3 : n - 2;
    }
    return n > 1 && size(2) <= size(1) ? n - 2 : -1;
}

// Sorts a in place.
void timSort(vector<int>& a) {
    int n = (int)a.size();
    vector<Run> runs;                    // finished runs that wait to be merged
    for (int start = 0; start < n; start = runs.back().end) {
        int end = findRun(a, start);
        int longer = max(end, min(start + MIN_RUN, n));
        insertionSort(a, start, end, longer);
        runs.push_back({start, longer});
        for (int i; (i = nextMerge(runs)) >= 0;) mergeRuns(a, runs, i);
    }
    while (runs.size() > 1) {            // merge whatever is still waiting
        int i = (int)runs.size() - 2;
        if (i > 0 && runs[i - 1].size() < runs[i + 1].size()) i--;
        mergeRuns(a, runs, i);
    }
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    timSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
