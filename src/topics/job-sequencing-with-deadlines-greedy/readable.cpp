#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Job { int deadline, profit; };

// Returns the highest profit. Every job takes one hour.
int jobSequencing(vector<Job> jobs) {
    sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) { return a.profit > b.profit; });
    int last = 0, total = 0;
    for (const Job& j : jobs) last = max(last, j.deadline);
    vector<bool> taken(last + 1, false);
    for (const Job& j : jobs) {
        for (int hour = j.deadline; hour >= 1; hour--) {   // as late as possible
            if (!taken[hour]) {
                taken[hour] = true;
                total += j.profit;
                break;
            }
        }
    }
    return total;
}

int main() {
    cout << jobSequencing({{2, 60}, {1, 100}, {3, 20}, {2, 40}, {1, 20}}) << '\n';   // 180
}
