#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

struct Activity { int start, end; };

// Returns as many activities as possible that do not overlap.
vector<Activity> selectActivities(vector<Activity> all) {
    sort(all.begin(), all.end(), [](const Activity& a, const Activity& b) { return a.end < b.end; });
    vector<Activity> chosen;
    int free = INT_MIN;                 // the time from which the hall is free
    for (const Activity& a : all) {
        if (a.start >= free) {
            chosen.push_back(a);
            free = a.end;
        }
    }
    return chosen;
}

int main() {
    for (const Activity& a : selectActivities({{1, 4}, {3, 5}, {0, 6}, {5, 7}, {3, 8}, {5, 9}, {6, 10}, {8, 11}}))
        cout << a.start << '-' << a.end << ' ';   // 1-4 5-7 8-11
    cout << '\n';
}
