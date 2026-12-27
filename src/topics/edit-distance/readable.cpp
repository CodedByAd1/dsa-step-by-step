#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Edits { int distance; vector<string> changes; };

// The fewest changes that turn x into y.
Edits editDistance(const string& x, const string& y) {
    int m = (int)x.size(), n = (int)y.size();
    // table[i][j] is for the first i letters of x and the first j letters of y.
    vector<vector<int>> table(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) table[i][0] = i;   // remove every letter
    for (int j = 0; j <= n; j++) table[0][j] = j;   // add every letter
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (x[i - 1] == y[j - 1]) {
                table[i][j] = table[i - 1][j - 1];
            } else {
                int replace = table[i - 1][j - 1];
                int remove = table[i - 1][j];
                int add = table[i][j - 1];
                table[i][j] = 1 + min({replace, remove, add});
            }
        }
    }

    // Walk back from the last cell to find the changes.
    vector<string> changes;
    int i = m, j = n;
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && x[i - 1] == y[j - 1]) {
            i--;
            j--;
        } else if (i > 0 && j > 0 && table[i][j] == table[i - 1][j - 1] + 1) {
            changes.push_back(string("replace ") + x[i - 1] + " by " + y[j - 1]);
            i--;
            j--;
        } else if (i > 0 && table[i][j] == table[i - 1][j] + 1) {
            changes.push_back(string("remove ") + x[i - 1]);
            i--;
        } else {
            changes.push_back(string("add ") + y[j - 1]);
            j--;
        }
    }
    reverse(changes.begin(), changes.end());
    return {table[m][n], changes};
}

int main() {
    Edits edits = editDistance("KITTEN", "SITTING");
    cout << edits.distance << '\n';                              // 3
    for (const string& s : edits.changes) cout << s << '\n';     // replace K by S, replace E by I, add G
}
