#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Returns one longest increasing subsequence, in O(n log n).
vector<int> longestIncreasing(const vector<int>& a) {
    vector<int> ends;                  // ends[k]: the smallest number that ends a run of length k + 1
    vector<int> where;                 // its position in a
    vector<int> before(a.size(), -1);
    for (int i = 0; i < (int)a.size(); i++) {
        // Binary search: a[i] can follow every end before place k.
        size_t k = lower_bound(ends.begin(), ends.end(), a[i]) - ends.begin();
        if (k > 0) before[i] = where[k - 1];
        if (k == ends.size()) {        // a longer run than any before
            ends.push_back(a[i]);
            where.push_back(i);
        } else {
            ends[k] = a[i];
            where[k] = i;
        }
    }

    vector<int> run;
    for (int i = where.empty() ? -1 : where.back(); i != -1; i = before[i]) run.push_back(a[i]);
    reverse(run.begin(), run.end());
    return run;
}

int main() {
    for (int v : longestIncreasing({10, 22, 9, 33, 21, 50, 41, 60, 80, 55})) cout << v << ' ';   // 10 22 33 41 60 80
}
