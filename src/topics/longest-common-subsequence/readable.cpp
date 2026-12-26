#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Returns one longest common subsequence of x and y.
string lcs(const string& x, const string& y) {
    int m = (int)x.size(), n = (int)y.size();
    // table[i][j] is the answer's length for
    // the first i letters of x and the first j letters of y.
    vector<vector<int>> table(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (x[i - 1] == y[j - 1]) {
                table[i][j] = table[i - 1][j - 1] + 1;
            } else {
                table[i][j] = max(table[i - 1][j], table[i][j - 1]);
            }
        }
    }

    // Walk back from the last cell to collect the letters.
    string letters;
    int i = m, j = n;
    while (i > 0 && j > 0) {
        if (x[i - 1] == y[j - 1]) {
            letters += x[i - 1];
            i--;
            j--;
        } else if (table[i - 1][j] >= table[i][j - 1]) {
            i--;
        } else {
            j--;
        }
    }
    reverse(letters.begin(), letters.end());
    return letters;
}

int main() {
    cout << lcs("STONE", "LONGEST") << '\n';   // ONE
}
