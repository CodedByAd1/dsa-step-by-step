#include <iostream>
#include <vector>
using namespace std;

struct Triplet { int row, column, value; };

// Turns a sparse matrix over. The triplets are sorted by row, and so is the result.
vector<Triplet> transpose(const vector<Triplet>& triplets, int columns) {
    vector<Triplet> result;
    for (int column = 0; column < columns; column++) {
        for (const Triplet& t : triplets) {
            if (t.column == column) result.push_back({t.column, t.row, t.value});
        }
    }
    return result;
}

int main() {
    for (const Triplet& t : transpose({{0, 2, 3}, {1, 0, 4}, {2, 1, 5}, {2, 3, 6}}, 4)) {
        cout << t.row << ' ' << t.column << ' ' << t.value << '\n';   // 0 1 4, 1 2 5, 2 0 3, 3 2 6
    }
}
