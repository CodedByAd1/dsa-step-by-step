#include <iostream>
#include <vector>
using namespace std;

// Finds somebody for a. Others may have to move to a new partner.
bool find(const vector<vector<int>>& fits, int a, vector<int>& partner, vector<bool>& asked) {
    for (int b : fits[a]) {
        if (asked[b]) continue;
        asked[b] = true;
        if (partner[b] == -1 || find(fits, partner[b], partner, asked)) {
            partner[b] = a;
            return true;
        }
    }
    return false;
}

// fits[a] lists everybody on the right that a fits with.
// The result holds, for each b on the right, its partner on the left, or -1.
vector<int> maximumMatching(const vector<vector<int>>& fits, int rightSize) {
    vector<int> partner(rightSize, -1);
    for (int a = 0; a < (int)fits.size(); a++) {
        vector<bool> asked(rightSize, false);
        find(fits, a, partner, asked);
    }
    return partner;
}

int main() {
    // Left: 0 = A, 1 = B, 2 = C. Right: 0, 1, 2.
    vector<int> partner = maximumMatching({{0, 1}, {0}, {1, 2}}, 3);
    for (int b = 0; b < 3; b++) cout << partner[b] << '-' << b << ' ';   // 1-0 0-1 2-2
}
