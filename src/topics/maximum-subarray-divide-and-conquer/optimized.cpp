#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Sums for one part: all of it, the best run from its start, the best run to its end, the best run.
struct Part { int total, start, end, best; };

Part solve(const vector<int>& a, int low, int high) {
    if (low == high) return {a[low], a[low], a[low], a[low]};
    int mid = (low + high) / 2;
    Part p = solve(a, low, mid);
    Part q = solve(a, mid + 1, high);
    // Joining two parts takes the same few steps for every size.
    return {p.total + q.total,
            max(p.start, p.total + q.start),
            max(q.end, q.total + p.end),
            max({p.best, q.best, p.end + q.start})};
}

int main() {
    vector<int> a = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << solve(a, 0, (int)a.size() - 1).best << '\n';   // 6
}
