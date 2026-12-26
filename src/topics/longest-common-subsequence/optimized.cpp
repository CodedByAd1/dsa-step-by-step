#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Returns only the length, keeping one row instead of the whole table.
int lcsLength(string x, string y) {
    if (y.size() > x.size()) swap(x, y);   // make the row as short as possible
    vector<int> row(y.size() + 1, 0);
    for (char a : x) {
        int diagonal = 0;                  // the cell above and to the left
        for (size_t j = 1; j <= y.size(); j++) {
            int above = row[j];
            if (a == y[j - 1]) row[j] = diagonal + 1;
            else row[j] = max(above, row[j - 1]);
            diagonal = above;
        }
    }
    return row.back();
}

int main() {
    cout << lcsLength("STONE", "LONGEST") << '\n';   // 3
}
