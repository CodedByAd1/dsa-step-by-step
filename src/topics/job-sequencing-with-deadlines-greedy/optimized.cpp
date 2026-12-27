#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Job { int deadline, profit; };

// The latest free hour that is not after this one. 0 means there is none.
int latest(vector<int>& free, int hour) {
    while (free[hour] != hour) hour = free[hour] = free[free[hour]];   // shortens the way for the next search
    return hour;
}

int jobSequencing(vector<Job> jobs) {
    sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) { return a.profit > b.profit; });
    int last = 0, total = 0;
    for (const Job& j : jobs) last = max(last, j.deadline);
    vector<int> free(last + 1);
    iota(free.begin(), free.end(), 0);
    for (const Job& j : jobs) {
        int hour = latest(free, j.deadline);
        if (hour == 0) continue;
        total += j.profit;
        free[hour] = hour - 1;                  // from now on, look one hour earlier
    }
    return total;
}

int main() {
    cout << jobSequencing({{2, 60}, {1, 100}, {3, 20}, {2, 40}, {1, 20}}) << '\n';   // 180
}
