#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// The smallest number of any range. Places count from 0.
class SparseTable {
public:
    SparseTable(const vector<int>& numbers) : table{numbers} {
        for (size_t half = 1; 2 * half <= numbers.size(); half *= 2) {
            const vector<int>& row = table.back();
            vector<int> next;
            for (size_t i = 0; i + half < row.size(); i++) next.push_back(min(row[i], row[i + half]));
            table.push_back(next);
        }
    }

    int smallest(int first, int last) const {
        int k = 0;
        while ((2 << k) <= last - first + 1) k++;            // the largest 2^k that fits
        return min(table[k][first], table[k][last - (1 << k) + 1]);
    }

private:
    vector<vector<int>> table;          // table[k][i] is for the 2^k numbers from place i on
};

int main() {
    SparseTable table({5, 8, 6, 3, 2, 7, 4, 6});
    cout << table.smallest(1, 6) << ' ' << table.smallest(5, 7) << '\n';   // 2 4
}
