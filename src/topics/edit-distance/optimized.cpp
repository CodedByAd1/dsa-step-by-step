#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Returns only the number of changes, keeping one row instead of the whole table.
int editDistance(string x, string y) {
    if (y.size() > x.size()) swap(x, y);         // make the row as short as possible
    vector<int> row(y.size() + 1);
    iota(row.begin(), row.end(), 0);
    for (size_t i = 1; i <= x.size(); i++) {
        int diagonal = row[0];
        row[0] = (int)i;
        for (size_t j = 1; j <= y.size(); j++) {
            int above = row[j];
            row[j] = x[i - 1] == y[j - 1] ? diagonal : 1 + min({diagonal, above, row[j - 1]});
            diagonal = above;
        }
    }
    return row.back();
}

int main() {
    cout << editDistance("KITTEN", "SITTING") << '\n';   // 3
}
