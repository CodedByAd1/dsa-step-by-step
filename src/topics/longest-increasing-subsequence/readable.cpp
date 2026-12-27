#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Returns one longest increasing subsequence of a.
vector<int> longestIncreasing(const vector<int>& a) {
    if (a.empty()) return {};
    int n = (int)a.size();
    vector<int> length(n, 1);      // the longest run that ends at each number
    vector<int> before(n, -1);     // the position of the number before it in that run
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (a[j] < a[i] && length[j] + 1 > length[i]) {
                length[i] = length[j] + 1;
                before[i] = j;
            }
        }
    }

    vector<int> run;
    int i = int(max_element(length.begin(), length.end()) - length.begin());
    for (; i != -1; i = before[i]) run.push_back(a[i]);
    reverse(run.begin(), run.end());
    return run;
}

int main() {
    for (int v : longestIncreasing({10, 22, 9, 33, 21, 50, 41, 60, 80, 55})) cout << v << ' ';   // 10 22 33 50 60 80
}
