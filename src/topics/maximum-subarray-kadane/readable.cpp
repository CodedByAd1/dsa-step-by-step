#include <iostream>
#include <vector>
using namespace std;

struct Run { int sum, first, last; };

// Returns the largest sum of neighbours, and the first and last place of that run.
Run kadane(const vector<int>& a) {
    Run best = {a[0], 0, 0};
    int here = a[0], start = 0;
    for (int i = 1; i < (int)a.size(); i++) {
        if (here < 0) {         // a sum below zero only pulls the next one down
            here = 0;
            start = i;
        }
        here += a[i];
        if (here > best.sum) best = {here, start, i};
    }
    return best;
}

int main() {
    Run run = kadane({-2, 1, -3, 4, -1, 2, 1, -5, 4});
    cout << run.sum << ' ' << run.first << ' ' << run.last << '\n';   // 6 3 6
}
